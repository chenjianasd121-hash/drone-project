"""Transactional SQLite snapshots, events, deduplication and ordered durable outbox."""

from __future__ import annotations

import json
import sqlite3
import threading
import uuid
from collections.abc import Iterator
from contextlib import contextmanager
from dataclasses import replace
from pathlib import Path
from typing import Any

from cloudwing_agent.communication.routing import is_latest, route_for
from cloudwing_agent.flight.models import OperationResult, OperationStatus, utc_now
from cloudwing_agent.generated.domain_models import (
    CommandAck,
    CommandStatus,
    MessageEnvelope,
    MissionCommand,
    MissionEvent,
    MissionEventPayload,
    MissionStatus,
    MissionSummary,
)
from cloudwing_agent.mission.state_machine import AgentError, StateMachine

from .schema import MIGRATIONS


def encode(value: Any) -> str:
    return json.dumps(value, sort_keys=True, separators=(",", ":"), allow_nan=False)


class LocalEventStore:
    def __init__(
        self, path: str | Path, *, agent_id: str, drone_id: str, coalesce_status: bool = False
    ) -> None:
        self.path = Path(path).resolve()
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self.agent_id = agent_id
        self.drone_id = drone_id
        self.coalesce_status = coalesce_status
        self._lock = threading.RLock()
        self._closed = False
        self.machine = StateMachine()
        self.command_machine = StateMachine("CommandStatus")
        self._db = sqlite3.connect(self.path, isolation_level=None, check_same_thread=False)
        self._db.row_factory = sqlite3.Row
        try:
            self._db.execute("PRAGMA foreign_keys=ON")
            self._db.execute("PRAGMA temp_store=MEMORY")
            self._db.execute("PRAGMA journal_mode=WAL")
            self._db.execute("PRAGMA synchronous=FULL")
            self._migrate()
            with self.transaction() as db:
                identity = encode({"agent_id": agent_id, "drone_id": drone_id})
                row = db.execute("SELECT value FROM metadata WHERE key='identity'").fetchone()
                if row and row[0] != identity:
                    raise AgentError("STORE_BINDING_MISMATCH", "SQLite belongs to another Agent")
                db.execute("INSERT OR IGNORE INTO metadata VALUES ('identity', ?)", (identity,))
            if coalesce_status:
                self._compact_legacy_status()
        except BaseException:
            self._db.close()
            self._closed = True
            raise

    def _migrate(self) -> None:
        with self.transaction() as db:
            version = db.execute("PRAGMA user_version").fetchone()[0]
            if version > len(MIGRATIONS):
                raise AgentError("STORE_SCHEMA_TOO_NEW", "SQLite schema is newer than this Agent")
            for index in range(version, len(MIGRATIONS)):
                for statement in MIGRATIONS[index]:
                    db.execute(statement)
                db.execute(f"PRAGMA user_version={index + 1}")

    @contextmanager
    def transaction(self) -> Iterator[sqlite3.Connection]:
        with self._lock:
            if self._closed:
                raise AgentError("STORE_CLOSED", "SQLite store is closed")
            self._db.execute("BEGIN IMMEDIATE")
            try:
                yield self._db
                self._db.execute("COMMIT")
            except BaseException:
                self._db.execute("ROLLBACK")
                raise

    def close(self) -> None:
        with self._lock:
            if not self._closed:
                self._db.close()
                self._closed = True

    def _enqueue(
        self,
        db: sqlite3.Connection,
        message_type: str,
        payload: dict[str, Any],
        context: MessageEnvelope | None = None,
    ) -> MessageEnvelope:
        envelope = MessageEnvelope(
            schema_version="1.0.0",
            message_id=str(uuid.uuid4()),
            message_type=message_type,
            occurred_at=utc_now(),
            producer="AGENT",
            trace_id=(context.trace_id if context else str(uuid.uuid4())),
            agent_id=self.agent_id,
            drone_id=self.drone_id,
            mission_id=context.mission_id if context else None,
            correlation_id=context.message_id if context else None,
            payload=payload,
        )
        if self.coalesce_status and is_latest(message_type):
            self._save_latest(db, envelope)
            return envelope
        db.execute(
            "INSERT INTO outbox(message_id, envelope_json) VALUES (?, ?)",
            (envelope.message_id, encode(envelope.to_dict())),
        )
        return envelope

    def _save_latest(self, db: sqlite3.Connection, envelope: MessageEnvelope) -> None:
        topic = route_for(envelope).topic
        old = db.execute(
            "SELECT envelope_json FROM latest_outbox WHERE topic=?", (topic,)
        ).fetchone()
        if old:
            previous = MessageEnvelope.from_dict(json.loads(old[0]))
            if envelope.payload.get("captured_at", envelope.occurred_at) < previous.payload.get(
                "captured_at", previous.occurred_at
            ):
                return
        db.execute(
            "INSERT INTO latest_outbox VALUES (?, ?, ?) ON CONFLICT(topic) DO UPDATE SET "
            "message_id=excluded.message_id, envelope_json=excluded.envelope_json",
            (topic, envelope.message_id, encode(envelope.to_dict())),
        )
        db.execute(
            "DELETE FROM latest_outbox WHERE rowid NOT IN "
            "(SELECT rowid FROM latest_outbox ORDER BY rowid DESC LIMIT 16)"
        )

    def _compact_legacy_status(self) -> None:
        with self.transaction() as db:
            rows = db.execute(
                "SELECT outbox_id, envelope_json FROM outbox ORDER BY outbox_id"
            ).fetchall()
            for row in rows:
                envelope = MessageEnvelope.from_dict(json.loads(row[1]))
                if is_latest(envelope.message_type):
                    self._save_latest(db, envelope)
                    db.execute("DELETE FROM outbox WHERE outbox_id=?", (row[0],))

    def clear_latest(self) -> None:
        with self.transaction() as db:
            db.execute("DELETE FROM latest_outbox")

    def latest_outbox(self) -> list[MessageEnvelope]:
        with self._lock:
            return [
                MessageEnvelope.from_dict(json.loads(row[0]))
                for row in self._db.execute(
                    "SELECT envelope_json FROM latest_outbox ORDER BY rowid"
                ).fetchall()
            ]

    def is_current_latest(self, message_id: str) -> bool:
        with self._lock:
            return (
                self._db.execute(
                    "SELECT 1 FROM latest_outbox WHERE message_id=?", (message_id,)
                ).fetchone()
                is not None
            )

    def mark_latest_published(self, message_id: str) -> None:
        with self.transaction() as db:
            db.execute("DELETE FROM latest_outbox WHERE message_id=?", (message_id,))

    def discard_latest(self, message_id: str) -> None:
        """Discard expired ephemeral data, without marking any reliable message as sent."""
        with self.transaction() as db:
            db.execute("DELETE FROM latest_outbox WHERE message_id=?", (message_id,))

    def enqueue(
        self,
        message_type: str,
        payload: dict[str, Any],
        context: MessageEnvelope | None = None,
    ) -> MessageEnvelope:
        with self.transaction() as db:
            return self._enqueue(db, message_type, payload, context)

    def pending_outbox(self) -> list[tuple[int, MessageEnvelope]]:
        with self._lock:
            rows = self._db.execute(
                "SELECT outbox_id, envelope_json FROM outbox "
                "WHERE published_at IS NULL ORDER BY outbox_id"
            ).fetchall()
        return [(row[0], MessageEnvelope.from_dict(json.loads(row[1]))) for row in rows]

    def mark_published(self, outbox_id: int) -> None:
        with self.transaction() as db:
            db.execute("UPDATE outbox SET published_at=? WHERE outbox_id=?", (utc_now(), outbox_id))

    def register_command(
        self,
        envelope: MessageEnvelope,
        command: MissionCommand,
    ) -> tuple[bool, CommandAck]:
        with self.transaction() as db:
            previous_message = db.execute(
                "SELECT * FROM received_messages WHERE message_id=?", (envelope.message_id,)
            ).fetchone()
            if previous_message:
                if previous_message["envelope_json"] != encode(envelope.to_dict()):
                    raise AgentError("MESSAGE_ID_CONFLICT", "message_id was reused with new data")
                ack = self._command_result(db, previous_message["command_id"])
                self._enqueue(db, "CommandAck", ack.to_dict(), envelope)
                return False, ack
            previous = db.execute(
                "SELECT * FROM commands WHERE command_id=?", (command.command_id,)
            ).fetchone()
            if previous:
                original = MessageEnvelope.from_dict(json.loads(previous["envelope_json"]))
                for field in (
                    "payload",
                    "agent_id",
                    "drone_id",
                    "mission_id",
                    "producer",
                    "message_type",
                    "schema_version",
                ):
                    if getattr(original, field) != getattr(envelope, field):
                        raise AgentError(
                            "COMMAND_ID_CONFLICT", "command_id was reused with new data"
                        )
                ack = CommandAck.from_dict(json.loads(previous["result_json"]))
            else:
                ack = self._ack(command.command_id, CommandStatus.RECEIVED, "command received")
                db.execute(
                    "INSERT INTO commands VALUES (?, ?, ?, ?, ?)",
                    (
                        command.command_id,
                        envelope.mission_id,
                        encode(envelope.to_dict()),
                        ack.status.value,
                        encode(ack.to_dict()),
                    ),
                )
            db.execute(
                "INSERT INTO received_messages VALUES (?, ?, ?, ?)",
                (envelope.message_id, command.command_id, encode(envelope.to_dict()), utc_now()),
            )
            self._enqueue(db, "CommandAck", ack.to_dict(), envelope)
            return previous is None, ack

    @staticmethod
    def _ack(
        command_id: str,
        status: CommandStatus,
        message: str,
        error_code: str | None = None,
        result: dict[str, Any] | None = None,
    ) -> CommandAck:
        return CommandAck(
            command_id=command_id,
            status=status,
            message=message,
            error_code=error_code,
            acknowledged_at=utc_now(),
            flight_controller_ack={"is_simulated": True, **(result or {})},
        )

    def _command_result(self, db: sqlite3.Connection, command_id: str) -> CommandAck:
        row = db.execute(
            "SELECT result_json FROM commands WHERE command_id=?", (command_id,)
        ).fetchone()
        if row is None:
            raise AgentError("COMMAND_NOT_FOUND", command_id)
        return CommandAck.from_dict(json.loads(row[0]))

    def command_result(self, command_id: str) -> CommandAck:
        with self._lock:
            return self._command_result(self._db, command_id)

    def set_command_result(
        self,
        command_id: str,
        status: CommandStatus,
        message: str,
        error_code: str | None = None,
        result: dict[str, Any] | None = None,
    ) -> CommandAck:
        with self.transaction() as db:
            current = self._command_result(db, command_id)
            self.command_machine.require(current.status, status)
            ack = self._ack(command_id, status, message, error_code, result)
            db.execute(
                "UPDATE commands SET status=?, result_json=? WHERE command_id=?",
                (status.value, encode(ack.to_dict()), command_id),
            )
            row = db.execute(
                "SELECT envelope_json FROM commands WHERE command_id=?", (command_id,)
            ).fetchone()
            self._enqueue(
                db, "CommandAck", ack.to_dict(), MessageEnvelope.from_dict(json.loads(row[0]))
            )
            return ack

    def _mission(self, db: sqlite3.Connection, mission_id: str) -> MissionSummary:
        row = db.execute(
            "SELECT snapshot_json FROM missions WHERE mission_id=?", (mission_id,)
        ).fetchone()
        if not row:
            raise AgentError("MISSION_NOT_FOUND", mission_id)
        return MissionSummary.from_dict(json.loads(row[0]))

    def mission(self, mission_id: str) -> MissionSummary:
        with self._lock:
            return self._mission(self._db, mission_id)

    def missions(self) -> list[MissionSummary]:
        with self._lock:
            return [
                MissionSummary.from_dict(json.loads(row[0]))
                for row in self._db.execute(
                    "SELECT snapshot_json FROM missions ORDER BY rowid"
                ).fetchall()
            ]

    def active_mission_id(self) -> str | None:
        with self._lock:
            row = self._db.execute("SELECT mission_id FROM missions WHERE active_slot=1").fetchone()
            return row[0] if row else None

    def reconciliation_required(self, mission_id: str) -> bool:
        with self._lock:
            row = self._db.execute(
                "SELECT reconciliation_required FROM missions WHERE mission_id=?", (mission_id,)
            ).fetchone()
            return bool(row and row[0])

    def add_mission(self, snapshot: MissionSummary, envelope: MessageEnvelope) -> None:
        with self.transaction() as db:
            if db.execute(
                "SELECT 1 FROM missions WHERE mission_id=?", (snapshot.mission_id,)
            ).fetchone():
                raise AgentError("MISSION_ALREADY_EXISTS", "existing missions are never replayed")
            if db.execute("SELECT 1 FROM missions WHERE active_slot=1").fetchone():
                raise AgentError("ACTIVE_MISSION_EXISTS", "another mission is active or unresolved")
            if snapshot.status != MissionStatus.ASSIGNED:
                raise AgentError("STATE_TRANSITION_NOT_ALLOWED", "start requires ASSIGNED snapshot")
            db.execute(
                "INSERT INTO missions VALUES (?, ?, ?, ?, ?, ?, 1, 0)",
                (
                    snapshot.mission_id,
                    encode(snapshot.to_dict()),
                    encode(envelope.to_dict()),
                    snapshot.status.value,
                    snapshot.version,
                    snapshot.last_event_sequence,
                ),
            )
            self._event(
                db, snapshot, "MISSION_ACCEPTED", None, snapshot.status, "assigned snapshot"
            )

    def _event(
        self,
        db: sqlite3.Connection,
        snapshot: MissionSummary,
        event_type: str,
        previous: str | None,
        target: str | None,
        reason: str,
    ) -> MissionSummary:
        event = MissionEvent(
            event_id=str(uuid.uuid4()),
            mission_id=snapshot.mission_id,
            sequence=snapshot.last_event_sequence + 1,
            event_type=event_type,
            from_state=previous,
            to_state=target,
            reason=reason,
            occurred_at=utc_now(),
            source="AGENT",
            is_simulated=True,
        )
        updated = replace(
            snapshot, last_event_sequence=event.sequence, updated_at=event.occurred_at
        )
        db.execute(
            "INSERT INTO mission_events VALUES (?, ?, ?, ?)",
            (event.event_id, event.mission_id, event.sequence, encode(event.to_dict())),
        )
        db.execute(
            "UPDATE missions SET snapshot_json=?, status=?, version=?, last_event_sequence=? "
            "WHERE mission_id=?",
            (
                encode(updated.to_dict()),
                updated.status.value,
                updated.version,
                updated.last_event_sequence,
                updated.mission_id,
            ),
        )
        context = db.execute(
            "SELECT envelope_json FROM missions WHERE mission_id=?", (snapshot.mission_id,)
        ).fetchone()
        payload = MissionEventPayload.from_dict(
            {
                key: value
                for key, value in event.to_dict().items()
                if key not in {"mission_id", "source"}
            }
        )
        self._enqueue(
            db,
            "MissionEventPayload",
            payload.to_dict(),
            MessageEnvelope.from_dict(json.loads(context[0])),
        )
        return updated

    def transition(
        self,
        mission_id: str,
        target: MissionStatus,
        *,
        expected_version: int | None = None,
        reason: str = "simulation step completed",
    ) -> MissionSummary:
        error: AgentError | None = None
        with self.transaction() as db:
            snapshot = self._mission(db, mission_id)
            try:
                if expected_version is not None and expected_version != snapshot.version:
                    raise AgentError("MISSION_VERSION_CONFLICT", "snapshot version differs")
                self.machine.require(snapshot.status, target)
                if target in {MissionStatus.DROP, MissionStatus.DELIVERED}:
                    attempt = db.execute(
                        "SELECT outcome FROM delivery_attempts WHERE mission_id=?", (mission_id,)
                    ).fetchone()
                    if not attempt or (
                        target == MissionStatus.DELIVERED and attempt[0] != "SUCCESS"
                    ):
                        raise AgentError(
                            "DELIVERY_EVIDENCE_REQUIRED", "durable evidence is missing"
                        )
            except AgentError as exc:
                error = exc
                self._event(
                    db,
                    snapshot,
                    "TRANSITION_REJECTED",
                    snapshot.status,
                    snapshot.status,
                    exc.error_code,
                )
            else:
                updated = replace(snapshot, status=target, version=snapshot.version + 1)
                snapshot = self._event(
                    db, updated, "STATE_CHANGED", snapshot.status, target, reason
                )
                if target in self.machine.terminal:
                    db.execute(
                        "UPDATE missions SET active_slot=NULL WHERE mission_id=? "
                        "AND reconciliation_required=0",
                        (mission_id,),
                    )
        if error:
            raise error
        return snapshot

    def events(self, mission_id: str) -> list[MissionEvent]:
        with self._lock:
            return [
                MissionEvent.from_dict(json.loads(row[0]))
                for row in self._db.execute(
                    "SELECT event_json FROM mission_events WHERE mission_id=? ORDER BY sequence",
                    (mission_id,),
                ).fetchall()
            ]

    def reserve_delivery(self, mission_id: str, expected_version: int) -> str:
        key = f"{mission_id}:DROP"
        with self.transaction() as db:
            snapshot = self._mission(db, mission_id)
            if db.execute(
                "SELECT 1 FROM delivery_attempts WHERE mission_id=?", (mission_id,)
            ).fetchone():
                raise AgentError("DUPLICATE_PAYLOAD_RELEASE", "durable delivery attempt exists")
            if snapshot.status != MissionStatus.HOVER or snapshot.version != expected_version:
                raise AgentError("DELIVERY_STATE_CONFLICT", "mission is no longer at checked HOVER")
            if db.execute(
                "SELECT reconciliation_required FROM missions WHERE mission_id=?", (mission_id,)
            ).fetchone()[0]:
                raise AgentError("RECONCILIATION_REQUIRED", "mission requires reconciliation")
            db.execute(
                "INSERT INTO delivery_attempts VALUES (?, ?, ?, 'UNKNOWN', NULL)",
                (key, mission_id, utc_now()),
            )
        return key

    def save_delivery_result(self, mission_id: str, result: OperationResult) -> None:
        with self.transaction() as db:
            outcome = "SUCCESS" if result.status == OperationStatus.SUCCESS else "UNKNOWN"
            cursor = db.execute(
                "UPDATE delivery_attempts SET outcome=?, result_json=? WHERE mission_id=? "
                "AND result_json IS NULL",
                (outcome, encode(result.to_dict()), mission_id),
            )
            if cursor.rowcount != 1:
                raise AgentError("DELIVERY_RESULT_CONFLICT", "delivery result is missing or final")

    def delivery_attempt(self, mission_id: str) -> dict[str, Any] | None:
        with self._lock:
            row = self._db.execute(
                "SELECT * FROM delivery_attempts WHERE mission_id=?", (mission_id,)
            ).fetchone()
        if not row:
            return None
        result = dict(row)
        result["result"] = json.loads(result.pop("result_json") or "null")
        return result

    def require_reconciliation(self, mission_id: str, reason: str) -> None:
        with self.transaction() as db:
            snapshot = self._mission(db, mission_id)
            changed = db.execute(
                "UPDATE missions SET reconciliation_required=1, active_slot=1 WHERE mission_id=? "
                "AND reconciliation_required=0",
                (mission_id,),
            ).rowcount
            if changed:
                self._event(
                    db,
                    snapshot,
                    "RECONCILIATION_REQUIRED",
                    snapshot.status,
                    snapshot.status,
                    reason,
                )

    def recover(self) -> None:
        for snapshot in self.missions():
            if snapshot.status not in self.machine.terminal or self.reconciliation_required(
                snapshot.mission_id
            ):
                self.require_reconciliation(snapshot.mission_id, "AGENT_RESTART_NO_ACTION_REPLAY")
        with self._lock:
            commands = self._db.execute("SELECT command_id, status FROM commands").fetchall()
        for row in commands:
            if row["status"] not in self.command_machine.terminal:
                self.set_command_result(
                    row["command_id"],
                    CommandStatus.TIMED_OUT,
                    "Agent restarted; reconcile before further action",
                    "RECONCILIATION_REQUIRED",
                )
