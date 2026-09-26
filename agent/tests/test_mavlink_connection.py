from __future__ import annotations

import time
from concurrent.futures import ThreadPoolExecutor
from dataclasses import replace

import pytest
from conftest import REPOSITORY_ROOT, free_udp_port, make_udp_config
from pymavlink import mavutil

from cloudwing_agent.flight import (
    Capability,
    CapabilityMatrix,
    MavlinkFlightController,
    OperationStatus,
)
from cloudwing_agent.flight.mavlink_simulator import MavlinkUdpSimulator

CAPABILITIES = REPOSITORY_ROOT / "contracts" / "mavlink" / "capabilities.json"


def wait_until(predicate: object, timeout_s: float = 1.0) -> None:
    deadline = time.monotonic() + timeout_s
    while not predicate() and time.monotonic() < deadline:  # type: ignore[operator]
        time.sleep(0.01)
    assert predicate()  # type: ignore[operator]


def test_udp_heartbeat_discovers_target_and_telemetry(udp_stack: object) -> None:
    simulator, controller = udp_stack
    result = controller.connect()
    assert result.status is OperationStatus.SUCCESS
    assert controller.target_system == simulator.source_system
    assert controller.target_component == simulator.source_component
    deadline = time.monotonic() + 1
    while not controller.get_telemetry().is_fresh and time.monotonic() < deadline:
        time.sleep(0.02)
    telemetry = controller.get_telemetry()
    assert telemetry.is_fresh
    assert telemetry.data.latitude_deg == simulator.latitude_deg
    assert telemetry.data.battery_remaining_pct == simulator.battery_remaining_pct
    assert telemetry.data.is_simulated is True


def test_heartbeat_timeout_fails_closed() -> None:
    port = free_udp_port()
    controller = MavlinkFlightController(
        make_udp_config(port, heartbeat_timeout_ms=120),
        CapabilityMatrix.load(CAPABILITIES),
    )
    result = controller.connect()
    assert result.status is OperationStatus.TIMED_OUT
    assert result.error_code == "HEARTBEAT_TIMEOUT"
    assert not controller.is_connected()


def test_heartbeat_expiry_marks_connection_stale(udp_stack: object) -> None:
    simulator, controller = udp_stack
    assert controller.connect().status is OperationStatus.SUCCESS
    simulator.heartbeat_enabled = False
    time.sleep(controller.config.heartbeat_timeout_ms / 1000 + 0.2)
    assert not controller.is_connected()


def test_telemetry_can_expire_while_heartbeat_continues(udp_stack: object) -> None:
    simulator, controller = udp_stack
    assert controller.connect().status is OperationStatus.SUCCESS
    deadline = time.monotonic() + 1
    while not controller.get_telemetry().is_fresh and time.monotonic() < deadline:
        time.sleep(0.02)
    simulator.telemetry_enabled = False
    time.sleep(controller.config.telemetry_timeout_ms / 1000 + 0.2)
    assert controller.is_connected()
    assert not controller.get_telemetry().is_fresh


def test_command_ack_accepted_is_not_action_completion(udp_stack: object) -> None:
    _, controller = udp_stack
    assert controller.connect().status is OperationStatus.SUCCESS
    result = controller.arm()
    assert result.status is OperationStatus.IN_PROGRESS
    assert result.acknowledged_at is not None
    assert result.completed_at is None
    assert result.raw_result and result.raw_result["ack_is_completion"] is False


def test_command_ack_denied_unsupported_and_timeout(udp_stack: object) -> None:
    simulator, controller = udp_stack
    assert controller.connect().status is OperationStatus.SUCCESS
    command = mavutil.mavlink.MAV_CMD_COMPONENT_ARM_DISARM
    simulator.set_ack_behavior(command, "DENIED")
    assert controller.arm().status is OperationStatus.REJECTED
    simulator.set_ack_behavior(command, "UNSUPPORTED")
    assert controller.arm().status is OperationStatus.NOT_SUPPORTED
    simulator.set_ack_behavior(command, "TIMEOUT")
    assert controller.arm().status is OperationStatus.TIMED_OUT


def test_allow_actuation_false_blocks_before_send() -> None:
    port = free_udp_port()
    controller = MavlinkFlightController(
        make_udp_config(port, allow_actuation=False),
        CapabilityMatrix.load(CAPABILITIES),
    )
    result = controller.arm()
    assert result.status is OperationStatus.SAFETY_BLOCKED
    assert result.error_code == "ACTUATION_DISABLED"


def test_unknown_capability_returns_not_supported_before_connection() -> None:
    port = free_udp_port()
    controller = MavlinkFlightController(
        make_udp_config(port, allow_actuation=True),
        CapabilityMatrix.load(CAPABILITIES),
    )
    result = controller.move_relative(1, 2, 3)
    assert result.status is OperationStatus.NOT_SUPPORTED
    assert result.error_code == "CAPABILITY_NOT_SUPPORTED"


def test_disconnect_releases_receiver_thread(udp_stack: object) -> None:
    _, controller = udp_stack
    assert controller.connect().status is OperationStatus.SUCCESS
    assert controller.receiver_is_alive
    assert controller.disconnect().status is OperationStatus.SUCCESS
    assert not controller.receiver_is_alive


def test_payload_requires_explicit_pwm_configuration(udp_stack: object) -> None:
    _, controller = udp_stack
    assert controller.connect().status is OperationStatus.SUCCESS
    result = controller.release_payload(mission_id="MIS-1")
    assert result.status is OperationStatus.SAFETY_BLOCKED
    assert result.error_code == "PAYLOAD_PWM_NOT_CONFIGURED"


def test_mavlink_payload_attempt_is_idempotent() -> None:
    port = free_udp_port()
    simulator = MavlinkUdpSimulator(
        endpoint=f"udpout:127.0.0.1:{port}",
        heartbeat_interval_s=0.05,
    )
    config = replace(
        make_udp_config(port),
        payload_pwm_channel=5,
        payload_release_pwm_us=1800,
        payload_release_hold_ms=80,
        payload_reset_pwm_us=1100,
        motor_pwm_channels=(1, 2, 3, 4),
    )
    controller = MavlinkFlightController(config, CapabilityMatrix.load(CAPABILITIES))
    simulator.start()
    try:
        assert controller.connect().status is OperationStatus.SUCCESS
        first = controller.release_payload(mission_id="MIS-1")
        second = controller.release_payload(mission_id="MIS-1")
        assert first.status is OperationStatus.IN_PROGRESS
        assert second.status is OperationStatus.REJECTED
        assert second.error_code == "DUPLICATE_PAYLOAD_RELEASE"
        commands = simulator.received_commands
        assert len(commands) == 2
        release, reset = commands
        assert release.command == mavutil.mavlink.MAV_CMD_DO_SET_SERVO
        assert reset.command == mavutil.mavlink.MAV_CMD_DO_SET_SERVO
        assert release.params[:2] == (5.0, 1800.0)
        assert reset.params[:2] == (5.0, 1100.0)
        assert reset.received_monotonic - release.received_monotonic >= 0.06
        assert first.raw_result is not None
        assert first.raw_result["release_sent"] is True
        assert first.raw_result["reset_sent"] is True
        assert first.raw_result["mechanical_result"] == "UNKNOWN"
        assert first.raw_result["release"]["status"] == "IN_PROGRESS"
        assert first.raw_result["reset"]["status"] == "IN_PROGRESS"
    finally:
        controller.disconnect()
        simulator.stop()


@pytest.mark.parametrize(
    "missing_field",
    (
        "payload_pwm_channel",
        "payload_release_pwm_us",
        "payload_release_hold_ms",
        "payload_reset_pwm_us",
    ),
)
def test_each_missing_payload_setting_blocks_all_pwm(missing_field: str) -> None:
    port = free_udp_port()
    simulator = MavlinkUdpSimulator(
        endpoint=f"udpout:127.0.0.1:{port}",
        heartbeat_interval_s=0.05,
    )
    values = {
        "payload_pwm_channel": 5,
        "payload_release_pwm_us": 1800,
        "payload_release_hold_ms": 40,
        "payload_reset_pwm_us": 1100,
    }
    values[missing_field] = None
    config = replace(make_udp_config(port), **values)
    controller = MavlinkFlightController(config, CapabilityMatrix.load(CAPABILITIES))
    simulator.start()
    try:
        assert controller.connect().status is OperationStatus.SUCCESS
        result = controller.release_payload(mission_id=f"MIS-{missing_field}")
        assert result.status is OperationStatus.SAFETY_BLOCKED
        assert result.error_code == "PAYLOAD_PWM_NOT_CONFIGURED"
        time.sleep(0.05)
        assert simulator.received_commands == ()
    finally:
        controller.disconnect()
        simulator.stop()


@pytest.mark.parametrize(
    ("allow_actuation", "capability_status", "expected_status", "expected_error"),
    (
        (False, "CONFIRMED", OperationStatus.SAFETY_BLOCKED, "ACTUATION_DISABLED"),
        (True, "UNKNOWN", OperationStatus.NOT_SUPPORTED, "CAPABILITY_NOT_SUPPORTED"),
    ),
)
def test_payload_preflight_guards_block_release_and_reset_pwm(
    allow_actuation: bool,
    capability_status: str,
    expected_status: OperationStatus,
    expected_error: str,
) -> None:
    port = free_udp_port()
    simulator = MavlinkUdpSimulator(
        endpoint=f"udpout:127.0.0.1:{port}", heartbeat_interval_s=0.03
    )
    config = replace(
        make_udp_config(port, allow_actuation=allow_actuation),
        payload_pwm_channel=5,
        payload_release_pwm_us=1800,
        payload_release_hold_ms=40,
        payload_reset_pwm_us=1100,
    )
    matrix = CapabilityMatrix(
        {
            "release_payload": Capability(
                name="release_payload",
                status=capability_status,
                details={"status": capability_status},
            )
        }
    )
    controller = MavlinkFlightController(config, matrix)
    simulator.start()
    try:
        assert controller.connect().status is OperationStatus.SUCCESS
        result = controller.release_payload(idempotency_key=f"BLOCK-{capability_status}")
        assert result.status is expected_status
        assert result.error_code == expected_error
        time.sleep(0.05)
        assert simulator.received_commands == ()
    finally:
        controller.disconnect()
        simulator.stop()


def test_disconnected_payload_call_cannot_send_release_or_reset_pwm() -> None:
    config = replace(
        make_udp_config(free_udp_port()),
        payload_pwm_channel=5,
        payload_release_pwm_us=1800,
        payload_release_hold_ms=40,
        payload_reset_pwm_us=1100,
    )
    controller = MavlinkFlightController(config, CapabilityMatrix.load(CAPABILITIES))
    result = controller.release_payload(idempotency_key="DISCONNECTED-DROP")
    assert result.status is OperationStatus.FAILED
    assert result.error_code == "NOT_CONNECTED"
    assert result.raw_command is None


@pytest.mark.parametrize(
    ("behavior", "expected_status"),
    (("DENIED", OperationStatus.REJECTED), ("TIMEOUT", OperationStatus.TIMED_OUT)),
)
def test_payload_reset_is_attempted_after_release_ack_failure(
    behavior: str, expected_status: OperationStatus
) -> None:
    port = free_udp_port()
    command = mavutil.mavlink.MAV_CMD_DO_SET_SERVO
    simulator = MavlinkUdpSimulator(
        endpoint=f"udpout:127.0.0.1:{port}",
        ack_behaviors={command: behavior},
        heartbeat_interval_s=0.03,
    )
    config = replace(
        make_udp_config(port, command_ack_timeout_ms=100),
        payload_pwm_channel=5,
        payload_release_pwm_us=1800,
        payload_release_hold_ms=100,
        payload_reset_pwm_us=1100,
    )
    controller = MavlinkFlightController(config, CapabilityMatrix.load(CAPABILITIES))
    simulator.start()
    try:
        assert controller.connect().status is OperationStatus.SUCCESS
        result = controller.release_payload(idempotency_key=f"DROP-{behavior}")
        assert result.status is expected_status
        assert result.raw_result is not None
        assert result.raw_result["reset_sent"] is True
        assert result.raw_result["mechanical_result"] == "UNKNOWN"
        commands = simulator.received_commands
        assert len(commands) == 2
        assert commands[0].params[:2] == (5.0, 1800.0)
        assert commands[1].params[:2] == (5.0, 1100.0)
        assert commands[1].received_monotonic - commands[0].received_monotonic >= 0.07
        duplicate = controller.release_payload(idempotency_key=f"DROP-{behavior}")
        assert duplicate.error_code == "DUPLICATE_PAYLOAD_RELEASE"
        assert len(simulator.received_commands) == 2
    finally:
        controller.disconnect()
        simulator.stop()


def test_wrong_source_heartbeat_does_not_keep_connection_online() -> None:
    port = free_udp_port()
    target = MavlinkUdpSimulator(
        endpoint=f"udpout:127.0.0.1:{port}",
        source_system=1,
        source_component=1,
        heartbeat_interval_s=0.03,
    )
    unrelated = MavlinkUdpSimulator(
        endpoint=f"udpout:127.0.0.1:{port}",
        source_system=2,
        source_component=1,
        heartbeat_interval_s=0.02,
    )
    controller = MavlinkFlightController(
        make_udp_config(port, heartbeat_timeout_ms=180), CapabilityMatrix.load(CAPABILITIES)
    )
    target.start()
    try:
        assert controller.connect().status is OperationStatus.SUCCESS
        unrelated.telemetry_enabled = False
        unrelated.start()
        target.heartbeat_enabled = False
        wait_until(lambda: not controller.receiver_is_alive, timeout_s=0.8)
        assert not controller.is_connected()
    finally:
        controller.disconnect()
        unrelated.stop()
        target.stop()


def test_wrong_component_telemetry_is_ignored_and_target_updates() -> None:
    port = free_udp_port()
    target = MavlinkUdpSimulator(
        endpoint=f"udpout:127.0.0.1:{port}",
        source_system=1,
        source_component=1,
        heartbeat_interval_s=0.03,
        telemetry_interval_s=0.03,
    )
    unrelated = MavlinkUdpSimulator(
        endpoint=f"udpout:127.0.0.1:{port}",
        source_system=1,
        source_component=42,
        telemetry_interval_s=0.02,
    )
    unrelated.latitude_deg = 10.0
    controller = MavlinkFlightController(
        make_udp_config(port, telemetry_timeout_ms=500), CapabilityMatrix.load(CAPABILITIES)
    )
    target.start()
    try:
        assert controller.connect().status is OperationStatus.SUCCESS
        wait_until(lambda: controller.get_telemetry().data.latitude_deg == target.latitude_deg)
        target.telemetry_enabled = False
        unrelated.heartbeat_enabled = False
        unrelated.start()
        time.sleep(0.12)
        assert controller.get_telemetry().data.latitude_deg == target.latitude_deg
        target.latitude_deg = 31.2304
        target.send_telemetry()
        wait_until(lambda: controller.get_telemetry().data.latitude_deg == 31.2304)
    finally:
        controller.disconnect()
        unrelated.stop()
        target.stop()


def test_explicit_component_whitelist_allows_same_system_telemetry() -> None:
    port = free_udp_port()
    target = MavlinkUdpSimulator(
        endpoint=f"udpout:127.0.0.1:{port}",
        source_system=1,
        source_component=1,
        heartbeat_interval_s=0.03,
    )
    extra = MavlinkUdpSimulator(
        endpoint=f"udpout:127.0.0.1:{port}",
        source_system=1,
        source_component=42,
        telemetry_interval_s=0.02,
    )
    extra.latitude_deg = 22.5431
    controller = MavlinkFlightController(
        make_udp_config(port, telemetry_component_whitelist=(42,)),
        CapabilityMatrix.load(CAPABILITIES),
    )
    target.start()
    try:
        assert controller.connect().status is OperationStatus.SUCCESS
        target.telemetry_enabled = False
        extra.heartbeat_enabled = False
        extra.start()
        wait_until(lambda: controller.get_telemetry().data.latitude_deg == extra.latitude_deg)
    finally:
        controller.disconnect()
        extra.stop()
        target.stop()


def test_wrong_source_ack_is_ignored_and_target_ack_is_accepted() -> None:
    port = free_udp_port()
    command = mavutil.mavlink.MAV_CMD_COMPONENT_ARM_DISARM
    target = MavlinkUdpSimulator(
        endpoint=f"udpout:127.0.0.1:{port}",
        source_system=1,
        source_component=1,
        ack_behaviors={command: "TIMEOUT"},
        heartbeat_interval_s=0.03,
    )
    unrelated = MavlinkUdpSimulator(
        endpoint=f"udpout:127.0.0.1:{port}",
        source_system=2,
        source_component=1,
        ack_behaviors={command: "TIMEOUT"},
    )
    unrelated.heartbeat_enabled = False
    unrelated.telemetry_enabled = False
    controller = MavlinkFlightController(
        make_udp_config(port, command_ack_timeout_ms=160), CapabilityMatrix.load(CAPABILITIES)
    )
    target.start()
    try:
        assert controller.connect().status is OperationStatus.SUCCESS
        unrelated.start()
        with ThreadPoolExecutor(max_workers=1) as executor:
            pending = executor.submit(controller.arm)
            time.sleep(0.04)
            unrelated.send_command_ack(command)
            assert pending.result(timeout=1).status is OperationStatus.TIMED_OUT
        target.set_ack_behavior(command, "ACCEPTED")
        time.sleep(0.08)
        assert controller.arm().status is OperationStatus.IN_PROGRESS
    finally:
        controller.disconnect()
        unrelated.stop()
        target.stop()
