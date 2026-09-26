from __future__ import annotations

import sqlite3
import sys
import uuid
from concurrent.futures import ThreadPoolExecutor
from dataclasses import replace
from pathlib import Path
from unittest.mock import patch

import pytest

from cloudwing_agent.communication import LocalCommunicationClient
from cloudwing_agent.config import AgentConfig, ConfigurationError
from cloudwing_agent.core import AgentCore
from cloudwing_agent.flight import OperationStatus, SimulatedOutcome
from cloudwing_agent.generated.domain_models import CommandStatus, MissionStatus
from cloudwing_agent.mission.state_machine import AgentError
from cloudwing_agent.simulator.agent_scenarios import (
    RecordingFlightController,
    mission_command,
    simulation_config,
)


@pytest.fixture
def core_stack(tmp_path: Path):
    config = simulation_config(tmp_path / "core.sqlite3")
    communication = LocalCommunicationClient()
    flight = RecordingFlightController()
    core = AgentCore(config, communication, flight)
    core.start()
    try:
        yield core, communication, flight
    finally:
        flight.resume.set()
        core.stop()


def test_start_stop_are_idempotent_and_publish_health_and_snapshot(core_stack) -> None:
    core, communication, flight = core_stack
    core.start()
    types = [m.message_type for m in communication.published]
    assert "AgentHeartbeat" in types and "HealthPayload" in types
    assert flight.is_connected()
    core.stop()
    core.stop()
    assert not flight.is_connected()
    assert not communication.is_connected
    assert not core.manager.worker_is_alive


def test_second_mission_can_run_after_first_success(core_stack) -> None:
    core, communication, flight = core_stack
    communication.inject(mission_command(core.config))
    core.wait_idle()
    communication.inject(mission_command(core.config, mission_id="SIM-MISSION-2"))
    core.wait_idle()
    assert all(m.status == MissionStatus.COMPLETED for m in core.store.missions())
    assert len(core.store.missions()) == 2
    assert flight.payload_release_count == 2


def test_complete_delivery_uses_shared_path_and_only_one_release(core_stack) -> None:
    core, communication, flight = core_stack
    envelope = mission_command(core.config)
    communication.inject(envelope)
    core.wait_idle()
    events = core.store.events("SIM-MISSION-1")
    states = [event.to_state for event in events if event.event_type == "STATE_CHANGED"]
    assert states == [
        "PREPARING",
        "TAKEOFF",
        "EN_ROUTE",
        "TARGET_APPROACH",
        "VISION_SEARCH",
        "VISION_ALIGN",
        "HOVER",
        "DROP",
        "DELIVERED",
        "RETURN_HOME",
        "COMPLETED",
    ]
    assert all(event.is_simulated for event in events)
    assert flight.payload_release_count == 1
    assert core.store.mission("SIM-MISSION-1").version == len(states)
    assert (
        core.store.command_result(envelope.payload["command_id"]).status == CommandStatus.SUCCEEDED
    )


@pytest.mark.parametrize(
    ("field", "value", "error"),
    [
        ("agent_id", "other", "COMMAND_BINDING_MISMATCH"),
        ("drone_id", "other", "COMMAND_BINDING_MISMATCH"),
        ("mission_id", "other", "MISSION_BINDING_MISMATCH"),
        ("producer", "AGENT", "INVALID_PRODUCER"),
        ("schema_version", "2.0.0", "INVALID_MESSAGE"),
        ("message_type", "wrong", "INVALID_MESSAGE"),
    ],
)
def test_invalid_envelope_is_rejected_before_any_action(core_stack, field, value, error) -> None:
    core, communication, flight = core_stack
    envelope = replace(mission_command(core.config), **{field: value})
    result = communication.inject(envelope)
    assert result.status == CommandStatus.REJECTED and result.error_code == error
    assert flight.calls == []


@pytest.mark.parametrize(
    ("field", "value", "error"),
    [
        ("config_version", "wrong", "CONFIG_VERSION_CONFLICT"),
        ("expected_mission_version", 100, "MISSION_VERSION_CONFLICT"),
        ("expires_at", "2000-01-01T00:00:00Z", "COMMAND_EXPIRED"),
        ("issued_at", "2099-01-01T00:00:00Z", "COMMAND_NOT_YET_VALID"),
        ("mission", None, "MISSION_REQUIRED"),
    ],
)
def test_invalid_command_is_rejected_before_any_action(core_stack, field, value, error) -> None:
    core, communication, flight = core_stack
    envelope = mission_command(core.config)
    result = communication.inject(replace(envelope, payload={**envelope.payload, field: value}))
    assert result.status == CommandStatus.REJECTED and result.error_code == error
    assert flight.calls == []


def test_second_active_mission_is_rejected(core_stack) -> None:
    core, communication, flight = core_stack
    flight.pause_action = "arm"
    communication.inject(mission_command(core.config))
    assert flight.entered.wait(2)
    result = communication.inject(mission_command(core.config, mission_id="other"))
    assert result.status == CommandStatus.REJECTED
    assert result.error_code == "ACTIVE_MISSION_EXISTS"
    flight.resume.set()
    core.wait_idle()
    assert len(core.store.missions()) == 1


def test_duplicate_message_and_command_do_not_reexecute(core_stack) -> None:
    core, communication, flight = core_stack
    envelope = mission_command(core.config)
    communication.inject(envelope)
    core.wait_idle()
    before = list(flight.calls)
    result = communication.inject(envelope)
    assert result == core.store.command_result(envelope.payload["command_id"])
    assert communication.inject(replace(envelope, message_id=str(uuid.uuid4()))) == result
    assert flight.calls == before
    with sqlite3.connect(core.store.path) as db:
        assert db.execute("SELECT count(*) FROM commands").fetchone()[0] == 1


@pytest.mark.parametrize("same_message_id", [True, False])
def test_reused_identifier_with_different_payload_is_rejected(core_stack, same_message_id) -> None:
    core, communication, flight = core_stack
    envelope = mission_command(core.config)
    communication.inject(envelope)
    core.wait_idle()
    before = list(flight.calls)
    conflicting = replace(
        envelope,
        payload={**envelope.payload, "reason": "different"},
        message_id=envelope.message_id if same_message_id else str(uuid.uuid4()),
    )
    with pytest.raises(AgentError) as error:
        communication.inject(conflicting)
    assert error.value.error_code == (
        "MESSAGE_ID_CONFLICT" if same_message_id else "COMMAND_ID_CONFLICT"
    )
    assert flight.calls == before


def test_state_query_does_not_advance_or_call_flight(core_stack) -> None:
    core, communication, flight = core_stack
    flight.pause_action = "arm"
    communication.inject(mission_command(core.config))
    assert flight.entered.wait(2)
    snapshot = core.store.mission("SIM-MISSION-1")
    calls = list(flight.calls)
    result = communication.inject(
        mission_command(core.config, command_type="STATE_QUERY", version=snapshot.version)
    )
    assert result.status == CommandStatus.SUCCEEDED
    assert core.store.mission("SIM-MISSION-1") == snapshot
    assert flight.calls == calls
    flight.resume.set()
    core.wait_idle()


def test_abort_stops_new_business_actions_after_current_action(core_stack) -> None:
    core, communication, flight = core_stack
    flight.pause_action = "arm"
    communication.inject(mission_command(core.config))
    assert flight.entered.wait(2)
    version = core.store.mission("SIM-MISSION-1").version
    abort = communication.inject(
        mission_command(core.config, command_type="MISSION_ABORT", version=version)
    )
    flight.resume.set()
    core.wait_idle()
    assert flight.calls == ["arm", "abort_current_action"]
    assert core.store.mission("SIM-MISSION-1").status == MissionStatus.ABORTED
    assert core.store.command_result(abort.command_id).status == CommandStatus.SUCCEEDED


@pytest.mark.parametrize(
    "action", ["arm", "takeoff", "goto_position", "hover", "release_payload", "return_home", "land"]
)
def test_flight_failure_stops_at_failed_action(core_stack, action) -> None:
    core, communication, flight = core_stack
    flight.queue_outcomes(action, [SimulatedOutcome.FAILED])
    ack = communication.inject(mission_command(core.config))
    core.wait_idle()
    assert flight.calls[-1] == action
    assert core.store.command_result(ack.command_id).status == CommandStatus.FAILED
    assert core.store.mission("SIM-MISSION-1").status == MissionStatus.FAILED
    assert core.store.reconciliation_required("SIM-MISSION-1")


@pytest.mark.parametrize(
    "status",
    [
        OperationStatus.IN_PROGRESS,
        OperationStatus.REJECTED,
        OperationStatus.TIMED_OUT,
        OperationStatus.SAFETY_BLOCKED,
    ],
)
def test_noncompleted_flight_result_never_advances(core_stack, status) -> None:
    core, communication, flight = core_stack
    result = replace(flight.arm(), status=status, error_code=None, completed_at=None)
    flight.disarm()
    flight.calls.clear()
    with (
        patch.object(flight, "arm", return_value=result),
        patch.object(flight, "takeoff") as takeoff,
    ):
        communication.inject(mission_command(core.config))
        core.wait_idle()
        takeoff.assert_not_called()
    assert core.store.mission("SIM-MISSION-1").status == MissionStatus.FAILED


def test_stop_waits_for_task_before_closing_resources(core_stack) -> None:
    core, communication, flight = core_stack
    flight.pause_action = "arm"
    communication.inject(mission_command(core.config))
    assert flight.entered.wait(2)
    with ThreadPoolExecutor(max_workers=1) as executor:
        stopping = executor.submit(core.stop)
        assert core.manager._cancel.wait(2)
        assert not stopping.done()
        flight.resume.set()
        stopping.result(timeout=3)
    assert not core.manager.worker_is_alive
    assert not flight.is_connected()
    assert "takeoff" not in flight.calls


def test_connection_failure_releases_store_and_lease(tmp_path: Path) -> None:
    config = simulation_config(tmp_path / "failure.sqlite3")
    flight = RecordingFlightController()
    result = replace(flight.connect(), status=OperationStatus.FAILED)
    core = AgentCore(config, flight=flight)
    with patch.object(flight, "connect", return_value=result):
        with pytest.raises(AgentError, match="simulator connected"):
            core.start()
    core.start()
    core.stop()


def test_two_cores_cannot_own_same_sqlite(core_stack) -> None:
    core, _, _ = core_stack
    other = AgentCore(core.config)
    with pytest.raises(AgentError) as error:
        other.start()
    assert error.value.error_code == "AGENT_ALREADY_RUNNING"


def test_hardware_mode_blocked_before_opening_resources() -> None:
    config = AgentConfig(run_mode="hardware")
    with patch("cloudwing_agent.core.agent.LocalEventStore") as store:
        with pytest.raises(ConfigurationError):
            AgentCore(config)
        store.assert_not_called()


def test_core_default_actuation_is_still_disabled(tmp_path: Path) -> None:
    config = replace(simulation_config(tmp_path / "disabled.sqlite3"), allow_actuation=False)
    communication = LocalCommunicationClient()
    core = AgentCore(config, communication)
    core.start()
    try:
        ack = communication.inject(mission_command(config))
        core.wait_idle()
        assert core.store.command_result(ack.command_id).error_code == "ACTUATION_DISABLED"
        assert core.flight.payload_release_count == 0
    finally:
        core.stop()


def test_injected_simulator_cannot_bypass_config_safety_switch(tmp_path: Path) -> None:
    config = replace(simulation_config(tmp_path / "injected.sqlite3"), allow_actuation=False)
    communication = LocalCommunicationClient()
    flight = RecordingFlightController()
    core = AgentCore(config, communication, flight)
    core.start()
    try:
        ack = communication.inject(mission_command(config))
        core.wait_idle()
        assert core.store.command_result(ack.command_id).error_code == "ACTUATION_DISABLED"
        assert flight.calls == []
    finally:
        core.stop()


def test_worker_start_failure_is_persisted_and_recoverable(core_stack) -> None:
    core, communication, flight = core_stack
    with patch(
        "cloudwing_agent.mission.manager.threading.Thread.start",
        side_effect=RuntimeError("thread creation failed"),
    ):
        ack = communication.inject(mission_command(core.config))
    assert ack.error_code == "WORKER_START_FAILED"
    assert ack.status == CommandStatus.FAILED
    assert core.store.reconciliation_required("SIM-MISSION-1")
    assert flight.calls == []


def test_communication_start_failure_closes_every_resource(tmp_path: Path) -> None:
    communication = LocalCommunicationClient()
    flight = RecordingFlightController()
    core = AgentCore(simulation_config(tmp_path / "start-fail.sqlite3"), communication, flight)
    with patch.object(communication, "start", side_effect=OSError("start failure")):
        with pytest.raises(OSError):
            core.start()
    assert not flight.is_connected()
    core.start()
    core.stop()


def test_communication_stop_failure_still_closes_flight_and_store(core_stack) -> None:
    core, communication, flight = core_stack
    with patch.object(communication, "stop", side_effect=OSError("stop failure")):
        with pytest.raises(OSError):
            core.stop()
    assert not flight.is_connected()
    assert core.store._closed
    replacement = AgentCore(core.config)
    replacement.start()
    replacement.stop()


def test_unhandled_worker_error_is_visible_and_cleanup_safe(core_stack) -> None:
    core, _, flight = core_stack
    from cloudwing_agent.generated.domain_models import MissionCommand

    envelope = mission_command(core.config)
    with patch.object(core.manager, "_run", side_effect=OSError("storage failed")):
        core.manager._worker_main(envelope, MissionCommand.from_dict(envelope.payload))
    with pytest.raises(AgentError, match="storage failed"):
        core.wait_idle()
    with pytest.raises(AgentError, match="storage failed"):
        core.stop()
    assert core.store._closed and not flight.is_connected()


def test_real_process_exit_after_release_does_not_replay(tmp_path: Path) -> None:
    import subprocess

    path = tmp_path / "crash.sqlite3"
    script = Path(__file__).parent / "helpers" / "crash_after_release.py"
    result = subprocess.run([sys.executable, str(script), str(path)], timeout=10, check=False)
    assert result.returncode == 73
    config = simulation_config(path)
    communication = LocalCommunicationClient()
    flight = RecordingFlightController()
    core = AgentCore(config, communication, flight)
    core.start()
    try:
        import json

        envelope = json.loads(path.with_suffix(".command.json").read_text(encoding="utf-8"))
        ack = communication.inject(envelope)
        assert ack.error_code == "RECONCILIATION_REQUIRED"
        assert core.store.delivery_attempt("SIM-MISSION-1")["outcome"] == "UNKNOWN"
        assert core.store.reconciliation_required("SIM-MISSION-1")
        assert path.with_suffix(".release-count").read_text(encoding="ascii") == "1"
        assert flight.calls == []
    finally:
        core.stop()
