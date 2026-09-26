from __future__ import annotations

from cloudwing_agent.flight import OperationStatus, SimulatedFlightController, SimulatedOutcome


def test_simulated_controller_full_state_flow() -> None:
    controller = SimulatedFlightController(allow_actuation=True)
    assert controller.connect().status is OperationStatus.SUCCESS
    assert controller.arm().status is OperationStatus.SUCCESS
    assert controller.takeoff(8.0).status is OperationStatus.SUCCESS
    assert controller.goto_position(30.1, 120.2, 8.0).status is OperationStatus.SUCCESS
    assert controller.move_relative(1.0, -2.0, 0.5).status is OperationStatus.SUCCESS
    assert controller.hover().status is OperationStatus.SUCCESS
    assert controller.return_home().status is OperationStatus.SUCCESS
    assert controller.land().status is OperationStatus.SUCCESS
    assert controller.disarm().status is OperationStatus.SUCCESS
    telemetry = controller.get_telemetry()
    assert telemetry.data.is_simulated is True
    assert telemetry.data.relative_altitude_m == 0.0
    assert controller.disconnect().status is OperationStatus.SUCCESS


def test_simulated_actuation_is_blocked_by_default() -> None:
    controller = SimulatedFlightController()
    controller.connect()
    result = controller.arm()
    assert result.status is OperationStatus.SAFETY_BLOCKED
    assert result.error_code == "ACTUATION_DISABLED"


def test_simulated_failure_rejection_and_timeout_injection() -> None:
    controller = SimulatedFlightController(allow_actuation=True)
    controller.connect()
    controller.queue_outcomes(
        "arm",
        [SimulatedOutcome.FAILED, SimulatedOutcome.REJECTED, SimulatedOutcome.TIMED_OUT],
    )
    assert controller.arm().status is OperationStatus.FAILED
    assert controller.arm().status is OperationStatus.REJECTED
    assert controller.arm().status is OperationStatus.TIMED_OUT


def test_simulated_payload_release_is_idempotent() -> None:
    controller = SimulatedFlightController(allow_actuation=True)
    controller.connect()
    first = controller.release_payload(mission_id="MIS-1")
    second = controller.release_payload(mission_id="MIS-1")
    assert first.status is OperationStatus.SUCCESS
    assert second.status is OperationStatus.REJECTED
    assert second.error_code == "DUPLICATE_PAYLOAD_RELEASE"
    assert controller.payload_release_count == 1


def test_simulated_abort_changes_state() -> None:
    controller = SimulatedFlightController(allow_actuation=True)
    controller.connect()
    assert controller.abort_current_action().status is OperationStatus.SUCCESS
    assert controller.get_telemetry().data.flight_mode == "SIMULATED_ABORTED"

