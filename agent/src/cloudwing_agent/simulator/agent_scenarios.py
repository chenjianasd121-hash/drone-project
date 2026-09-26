"""Executable Agent-only delivery scenarios. No broker, camera or hardware access."""

from __future__ import annotations

import threading
import uuid
from collections.abc import Callable
from dataclasses import replace
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

from cloudwing_agent.communication import LocalCommunicationClient
from cloudwing_agent.config import AgentConfig
from cloudwing_agent.core import AgentCore
from cloudwing_agent.flight import OperationResult, SimulatedFlightController
from cloudwing_agent.generated.domain_models import (
    CommandStatus,
    MessageEnvelope,
    MissionCommand,
    MissionStatus,
    MissionSummary,
)
from cloudwing_agent.mission.state_machine import AgentError
from cloudwing_agent.storage import LocalEventStore

from .vision import aligned_vision


def simulation_config(database: Path) -> AgentConfig:
    return AgentConfig(
        agent_id="SIM-AGENT-1",
        drone_id="SIM-DRONE-1",
        config_version="sim-v1",
        local_event_store_path=str(database),
        allow_actuation=True,
        simulation_takeoff_altitude_m=8.0,
    )


def mission_command(
    config: AgentConfig,
    *,
    mission_id: str = "SIM-MISSION-1",
    command_type: str = "MISSION_START",
    version: int = 0,
    expires_in_s: float = 60,
) -> MessageEnvelope:
    now = datetime.now(timezone.utc)
    now_text = now.isoformat(timespec="milliseconds").replace("+00:00", "Z")
    assert config.agent_id and config.drone_id and config.config_version
    snapshot = MissionSummary(
        mission_id=mission_id,
        order_id="SIM-ORDER-1",
        agent_id=config.agent_id,
        drone_id=config.drone_id,
        status=MissionStatus.ASSIGNED,
        target_latitude_deg=30.1,
        target_longitude_deg=120.2,
        target_april_tag_id=7,
        config_version=config.config_version,
        last_event_sequence=0,
        version=version,
        created_at=now_text,
        updated_at=now_text,
    )
    command = MissionCommand(
        command_id=str(uuid.uuid4()),
        command_type=command_type,
        issued_at=now_text,
        expires_at=(now + timedelta(seconds=expires_in_s)).isoformat().replace("+00:00", "Z"),
        expected_mission_version=version,
        config_version=config.config_version,
        mission=snapshot.to_dict() if command_type == "MISSION_START" else None,
        simulation_origin=(
            {"station_id": "SIM-STATION-1", "latitude_deg": 30.099, "longitude_deg": 120.199}
            if command_type == "MISSION_START"
            else None
        ),
    )
    return MessageEnvelope(
        schema_version="1.0.0",
        message_id=str(uuid.uuid4()),
        message_type="MissionCommand",
        occurred_at=now_text,
        producer="SERVER",
        trace_id=str(uuid.uuid4()),
        agent_id=config.agent_id,
        drone_id=config.drone_id,
        mission_id=mission_id,
        payload=command.to_dict(),
    )


class RecordingFlightController(SimulatedFlightController):
    """Record software actions and optionally pause at an action boundary for recovery tests."""

    def __init__(self, *, pause_action: str | None = None) -> None:
        super().__init__(allow_actuation=True)
        self.calls: list[str] = []
        self.pause_action = pause_action
        self.entered = threading.Event()
        self.resume = threading.Event()

    def _apply_outcome(
        self,
        action: str,
        raw_command: dict[str, object] | None = None,
    ) -> OperationResult:
        self.calls.append(action)
        if action == self.pause_action:
            self.entered.set()
            if not self.resume.wait(5):
                raise TimeoutError(f"test did not resume {action}")
        return super()._apply_outcome(action, raw_command)


def reach_hover(store: LocalEventStore, envelope: MessageEnvelope) -> MissionSummary:
    command = MissionCommand.from_dict(envelope.payload)
    assert command.mission is not None
    snapshot = MissionSummary.from_dict(command.mission)
    store.add_mission(snapshot, envelope)
    for state in (
        MissionStatus.PREPARING,
        MissionStatus.TAKEOFF,
        MissionStatus.EN_ROUTE,
        MissionStatus.TARGET_APPROACH,
        MissionStatus.VISION_SEARCH,
        MissionStatus.VISION_ALIGN,
        MissionStatus.HOVER,
    ):
        store.transition(snapshot.mission_id, state)
    return store.mission(snapshot.mission_id)


def delivery_happy_path_agent(path: Path) -> None:
    config = simulation_config(path)
    communication = LocalCommunicationClient()
    flight = RecordingFlightController()
    core = AgentCore(config, communication, flight)
    core.start()
    try:
        envelope = mission_command(config)
        communication.inject(envelope)
        core.wait_idle()
        assert core.store.mission("SIM-MISSION-1").status == MissionStatus.COMPLETED
        assert (
            core.store.command_result(envelope.payload["command_id"]).status
            == CommandStatus.SUCCEEDED
        )
        assert flight.calls == [
            "arm",
            "takeoff",
            "goto_position",
            "hover",
            "release_payload",
            "return_home",
            "land",
            "disarm",
        ]
        assert flight.payload_release_count == 1
        assert flight.get_telemetry().data.relative_altitude_m == 0
        events = core.store.events("SIM-MISSION-1")
        assert all(event.is_simulated for event in events)
        assert [event.sequence for event in events] == list(range(1, len(events) + 1))
        assert not core.store.pending_outbox()
    finally:
        core.stop()


def duplicate_drop_blocked(path: Path) -> None:
    config = simulation_config(path)
    core = AgentCore(config)
    core.start()
    try:
        snapshot = reach_hover(core.store, mission_command(config))
        vision = aligned_vision(snapshot)
        core.delivery.release(snapshot.mission_id, vision, is_simulated=True)
        try:
            core.delivery.release(snapshot.mission_id, vision, is_simulated=True)
        except AgentError as exc:
            assert exc.error_code == "DUPLICATE_PAYLOAD_RELEASE"
        else:
            raise AssertionError("duplicate delivery was not blocked")
        assert core.flight.payload_release_count == 1
        attempt = core.store.delivery_attempt(snapshot.mission_id)
        assert attempt is not None and attempt["outcome"] == "SUCCESS"
    finally:
        core.stop()


def agent_restart_reconcile(path: Path) -> None:
    config = simulation_config(path)
    envelope = mission_command(config)
    core = AgentCore(config)
    core.start()
    try:
        command = MissionCommand.from_dict(envelope.payload)
        core.store.register_command(envelope, command)
        core.store.set_command_result(command.command_id, CommandStatus.ACKNOWLEDGED, "accepted")
        core.store.set_command_result(command.command_id, CommandStatus.EXECUTING, "executing")
        snapshot = reach_hover(core.store, envelope)
        core.delivery.release(snapshot.mission_id, aligned_vision(snapshot), is_simulated=True)
        assert core.flight.payload_release_count == 1
    finally:
        core.stop()
    communication = LocalCommunicationClient()
    flight = RecordingFlightController()
    recovered = AgentCore(config, communication, flight)
    recovered.start()
    try:
        saved = communication.inject(envelope)
        assert saved.error_code == "RECONCILIATION_REQUIRED"
        assert recovered.store.reconciliation_required("SIM-MISSION-1")
        assert recovered.store.mission("SIM-MISSION-1").status == MissionStatus.DELIVERED
        assert flight.calls == []
        attempt = recovered.store.delivery_attempt("SIM-MISSION-1")
        assert attempt is not None and attempt["outcome"] == "SUCCESS"
    finally:
        recovered.stop()


def communication_disconnect_outbox(path: Path) -> None:
    config = simulation_config(path)
    communication = LocalCommunicationClient()
    flight = RecordingFlightController(pause_action="arm")
    core = AgentCore(config, communication, flight)
    core.start()
    try:
        communication.inject(mission_command(config))
        assert flight.entered.wait(2)
        communication.disconnect()
        flight.resume.set()
        core.wait_idle()
        pending = core.store.pending_outbox()
        assert pending
        previous_ids = [message.message_id for message in communication.published]
        calls = list(flight.calls)
        communication.reconnect()
        published = list(communication.published)
        assert [
            message.message_id
            for message in published[len(previous_ids) : len(previous_ids) + len(pending)]
        ] == [message.message_id for _, message in pending]
        sequences = [
            m.payload["sequence"] for m in published if m.message_type == "MissionEventPayload"
        ]
        assert sequences == sorted(set(sequences))
        assert core.store.pending_outbox() == []
        assert calls == flight.calls
    finally:
        flight.resume.set()
        core.stop()


def invalid_transition_blocked(path: Path) -> None:
    config = simulation_config(path)
    store = LocalEventStore(path, agent_id=config.agent_id or "", drone_id=config.drone_id or "")
    try:
        envelope = mission_command(config)
        store.add_mission(MissionSummary.from_dict(envelope.payload["mission"]), envelope)
        try:
            store.transition("SIM-MISSION-1", MissionStatus.COMPLETED)
        except AgentError as exc:
            assert exc.error_code == "STATE_TRANSITION_NOT_ALLOWED"
        else:
            raise AssertionError("invalid transition was not rejected")
        assert store.mission("SIM-MISSION-1").status == MissionStatus.ASSIGNED
    finally:
        store.close()


def expired_or_duplicate_command_blocked(path: Path) -> None:
    config = simulation_config(path)
    communication = LocalCommunicationClient()
    flight = RecordingFlightController()
    core = AgentCore(config, communication, flight)
    core.start()
    try:
        ack = communication.inject(mission_command(config, expires_in_s=-1))
        assert ack.error_code == "COMMAND_EXPIRED"
        assert flight.calls == []
        envelope = mission_command(config)
        communication.inject(envelope)
        core.wait_idle()
        calls = list(flight.calls)
        saved = communication.inject(replace(envelope, message_id=str(uuid.uuid4())))
        assert saved.status == CommandStatus.SUCCEEDED
        assert flight.calls == calls
    finally:
        core.stop()


SCENARIOS: dict[str, Callable[[Path], None]] = {
    "delivery_happy_path_agent": delivery_happy_path_agent,
    "duplicate_drop_blocked": duplicate_drop_blocked,
    "agent_restart_reconcile": agent_restart_reconcile,
    "communication_disconnect_outbox": communication_disconnect_outbox,
    "invalid_transition_blocked": invalid_transition_blocked,
    "expired_or_duplicate_command_blocked": expired_or_duplicate_command_blocked,
}


def run_scenarios(directory: Path) -> list[dict[str, Any]]:
    directory.mkdir(parents=True, exist_ok=True)
    results = []
    for name, execute in SCENARIOS.items():
        execute(directory / f"{name}.sqlite3")
        results.append({"scenario": name, "passed": True, "is_simulated": True})
        print(f"[PASS] AGENT_ONLY {name}")
    return results
