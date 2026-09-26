from __future__ import annotations

import json
import sqlite3
import uuid
from concurrent.futures import ThreadPoolExecutor
from dataclasses import replace
from pathlib import Path
from unittest.mock import patch

import pytest

from cloudwing_agent.generated.domain_models import (
    CommandStatus,
    MissionCommand,
    MissionStatus,
    MissionSummary,
)
from cloudwing_agent.mission.state_machine import AgentError, StateMachine
from cloudwing_agent.simulator.agent_scenarios import (
    mission_command,
    reach_hover,
    simulation_config,
)
from cloudwing_agent.storage import LocalEventStore
from cloudwing_agent.storage.schema import MIGRATIONS


@pytest.fixture
def store(tmp_path: Path):
    value = LocalEventStore(
        tmp_path / "events.sqlite3", agent_id="SIM-AGENT-1", drone_id="SIM-DRONE-1"
    )
    try:
        yield value
    finally:
        value.close()


def test_sqlite_schema_version_and_reopen(store: LocalEventStore) -> None:
    envelope = mission_command(simulation_config(store.path))
    snapshot = MissionSummary.from_dict(envelope.payload["mission"])
    store.add_mission(snapshot, envelope)
    command = MissionCommand.from_dict(envelope.payload)
    store.register_command(envelope, command)
    store.close()
    reopened = LocalEventStore(store.path, agent_id="SIM-AGENT-1", drone_id="SIM-DRONE-1")
    try:
        assert reopened.mission(snapshot.mission_id).status == MissionStatus.ASSIGNED
        assert len(reopened.events(snapshot.mission_id)) == 1
        assert reopened.command_result(command.command_id).status == CommandStatus.RECEIVED
        assert reopened.pending_outbox()
        with sqlite3.connect(store.path) as db:
            assert db.execute("PRAGMA user_version").fetchone()[0] == len(MIGRATIONS)
    finally:
        reopened.close()


def test_schema_too_new_is_rejected(tmp_path: Path) -> None:
    path = tmp_path / "future.sqlite3"
    with sqlite3.connect(path) as db:
        db.execute("PRAGMA user_version=100")
    with pytest.raises(AgentError, match="newer"):
        LocalEventStore(path, agent_id="a", drone_id="d")


def test_migration_failure_rolls_back_whole_version(tmp_path: Path) -> None:
    path = tmp_path / "broken.sqlite3"
    with patch(
        "cloudwing_agent.storage.event_store.MIGRATIONS",
        (("CREATE TABLE partial (id INTEGER)", "INVALID SQL"),),
    ):
        with pytest.raises(sqlite3.OperationalError):
            LocalEventStore(path, agent_id="a", drone_id="d")
    with sqlite3.connect(path) as db:
        assert db.execute("PRAGMA user_version").fetchone()[0] == 0
        assert db.execute("SELECT name FROM sqlite_master WHERE name='partial'").fetchone() is None
    LocalEventStore(path, agent_id="a", drone_id="d").close()


def test_transaction_rolls_back_snapshot_event_and_outbox(store: LocalEventStore) -> None:
    envelope = mission_command(simulation_config(store.path))
    store.add_mission(MissionSummary.from_dict(envelope.payload["mission"]), envelope)
    before = store.mission("SIM-MISSION-1")
    pending = store.pending_outbox()
    with patch.object(store, "_enqueue", side_effect=OSError("disk full")):
        with pytest.raises(OSError):
            store.transition("SIM-MISSION-1", MissionStatus.PREPARING)
    assert store.mission("SIM-MISSION-1") == before
    assert len(store.events("SIM-MISSION-1")) == 1
    assert store.pending_outbox() == pending


def test_illegal_transition_preserves_state_and_records_error(store: LocalEventStore) -> None:
    envelope = mission_command(simulation_config(store.path))
    store.add_mission(MissionSummary.from_dict(envelope.payload["mission"]), envelope)
    with pytest.raises(AgentError) as error:
        store.transition("SIM-MISSION-1", MissionStatus.COMPLETED)
    assert error.value.error_code == "STATE_TRANSITION_NOT_ALLOWED"
    snapshot = store.mission("SIM-MISSION-1")
    assert snapshot.status == MissionStatus.ASSIGNED and snapshot.version == 0
    assert store.events(snapshot.mission_id)[-1].reason == error.value.error_code


def test_shared_state_machine_matches_source_contract() -> None:
    source = Path(__file__).resolve().parents[2] / "contracts" / "state-machines.json"
    machines = json.loads(source.read_text(encoding="utf-8"))["machines"]
    for name, definition in machines.items():
        machine = StateMachine(name)
        assert machine.transitions == frozenset(tuple(edge) for edge in definition["transitions"])
        assert machine.terminal == frozenset(definition["terminal"])
        for previous, target in definition["transitions"]:
            machine.require(previous, target)


def test_version_conflict_blocks_transition(store: LocalEventStore) -> None:
    envelope = mission_command(simulation_config(store.path))
    store.add_mission(MissionSummary.from_dict(envelope.payload["mission"]), envelope)
    with pytest.raises(AgentError) as error:
        store.transition("SIM-MISSION-1", MissionStatus.PREPARING, expected_version=99)
    assert error.value.error_code == "MISSION_VERSION_CONFLICT"
    assert store.mission("SIM-MISSION-1").status == MissionStatus.ASSIGNED


def test_two_stores_enforce_single_active_mission(store: LocalEventStore) -> None:
    second = LocalEventStore(store.path, agent_id=store.agent_id, drone_id=store.drone_id)
    try:
        envelope = mission_command(simulation_config(store.path))
        store.add_mission(MissionSummary.from_dict(envelope.payload["mission"]), envelope)
        other = mission_command(simulation_config(store.path), mission_id="other")
        with pytest.raises(AgentError) as error:
            second.add_mission(MissionSummary.from_dict(other.payload["mission"]), other)
        assert error.value.error_code == "ACTIVE_MISSION_EXISTS"
    finally:
        second.close()


def test_delivery_claim_is_unique_across_connections(store: LocalEventStore) -> None:
    snapshot = reach_hover(store, mission_command(simulation_config(store.path)))
    second = LocalEventStore(store.path, agent_id=store.agent_id, drone_id=store.drone_id)

    def reserve(candidate: LocalEventStore) -> str:
        try:
            return candidate.reserve_delivery(snapshot.mission_id, snapshot.version)
        except AgentError as exc:
            return exc.error_code

    try:
        with ThreadPoolExecutor(max_workers=2) as executor:
            results = list(executor.map(reserve, (store, second)))
        assert sorted(results) == sorted(["SIM-MISSION-1:DROP", "DUPLICATE_PAYLOAD_RELEASE"])
        with sqlite3.connect(store.path) as db:
            assert db.execute("SELECT count(*) FROM delivery_attempts").fetchone()[0] == 1
    finally:
        second.close()


def test_message_and_command_dedup_survive_reopen(store: LocalEventStore) -> None:
    envelope = mission_command(simulation_config(store.path))
    command = MissionCommand.from_dict(envelope.payload)
    assert store.register_command(envelope, command)[0]
    assert not store.register_command(envelope, command)[0]
    assert not store.register_command(replace(envelope, message_id=str(uuid.uuid4())), command)[0]
    store.close()
    reopened = LocalEventStore(store.path, agent_id=store.agent_id, drone_id=store.drone_id)
    try:
        assert not reopened.register_command(envelope, command)[0]
        with sqlite3.connect(store.path) as db:
            assert db.execute("SELECT count(*) FROM commands").fetchone()[0] == 1
            assert db.execute("SELECT count(*) FROM received_messages").fetchone()[0] == 2
    finally:
        reopened.close()


def test_recovery_retains_unknown_claim_and_never_advances_state(store: LocalEventStore) -> None:
    snapshot = reach_hover(store, mission_command(simulation_config(store.path)))
    store.reserve_delivery(snapshot.mission_id, snapshot.version)
    store.close()
    reopened = LocalEventStore(store.path, agent_id=store.agent_id, drone_id=store.drone_id)
    try:
        reopened.recover()
        assert reopened.mission(snapshot.mission_id).status == MissionStatus.HOVER
        assert reopened.reconciliation_required(snapshot.mission_id)
        assert reopened.delivery_attempt(snapshot.mission_id)["outcome"] == "UNKNOWN"
        with pytest.raises(AgentError):
            reopened.reserve_delivery(snapshot.mission_id, snapshot.version)
    finally:
        reopened.close()


def test_mission_events_are_immutable_and_foreign_keys_enabled(store: LocalEventStore) -> None:
    snapshot = reach_hover(store, mission_command(simulation_config(store.path)))
    with pytest.raises(sqlite3.IntegrityError, match="immutable"):
        with store.transaction() as db:
            db.execute("DELETE FROM mission_events WHERE mission_id=?", (snapshot.mission_id,))
    with pytest.raises(sqlite3.IntegrityError):
        with store.transaction() as db:
            db.execute(
                "INSERT INTO delivery_attempts VALUES ('bad', 'missing', 'now', 'UNKNOWN', NULL)"
            )


def test_database_binding_cannot_be_reassigned(store: LocalEventStore) -> None:
    with pytest.raises(AgentError, match="another Agent"):
        LocalEventStore(store.path, agent_id="other", drone_id=store.drone_id)


def test_ordered_migration_upgrades_existing_database_without_losing_data(
    store: LocalEventStore,
) -> None:
    envelope = mission_command(simulation_config(store.path))
    store.add_mission(MissionSummary.from_dict(envelope.payload["mission"]), envelope)
    store.close()
    migrations = (*MIGRATIONS, ("CREATE TABLE upgrade_probe (id INTEGER PRIMARY KEY)",))
    with patch("cloudwing_agent.storage.event_store.MIGRATIONS", migrations):
        upgraded = LocalEventStore(store.path, agent_id=store.agent_id, drone_id=store.drone_id)
        try:
            assert upgraded.mission("SIM-MISSION-1").status == MissionStatus.ASSIGNED
            assert upgraded.events("SIM-MISSION-1")
            with sqlite3.connect(store.path) as db:
                assert db.execute("PRAGMA user_version").fetchone()[0] == len(migrations)
                assert db.execute(
                    "SELECT name FROM sqlite_master WHERE name='upgrade_probe'"
                ).fetchone()
        finally:
            upgraded.close()
