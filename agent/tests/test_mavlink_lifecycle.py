from __future__ import annotations

import queue
import threading
import time
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass
from typing import Any

from conftest import REPOSITORY_ROOT, make_udp_config

from cloudwing_agent.flight import CapabilityMatrix, MavlinkFlightController, OperationStatus
from cloudwing_agent.flight.connection import HeartbeatIdentity, MavlinkConnectionError

CAPABILITIES = REPOSITORY_ROOT / "contracts" / "mavlink" / "capabilities.json"


class FakeMessage:
    def __init__(
        self,
        message_type: str,
        *,
        source_system: int = 1,
        source_component: int = 1,
        **fields: object,
    ) -> None:
        self._message_type = message_type
        self._source_system = source_system
        self._source_component = source_component
        for name, value in fields.items():
            setattr(self, name, value)

    def get_type(self) -> str:
        return self._message_type

    def get_srcSystem(self) -> int:
        return self._source_system

    def get_srcComponent(self) -> int:
        return self._source_component


class FakeMavSender:
    def command_long_send(self, *args: object) -> None:
        del args


class FakeMaster:
    def __init__(self) -> None:
        self.mav = FakeMavSender()
        self.closed = False
        self._messages: queue.Queue[FakeMessage | Exception] = queue.Queue()

    def push(self, message: FakeMessage | Exception) -> None:
        self._messages.put(message)

    def recv_match(self, *, blocking: bool, timeout: float) -> FakeMessage | None:
        assert blocking
        try:
            item = self._messages.get(timeout=timeout)
        except queue.Empty:
            return None
        if isinstance(item, Exception):
            raise item
        return item

    def close(self) -> None:
        self.closed = True


@dataclass
class FakeConnection:
    master: FakeMaster
    fail: Exception | None = None
    close_count: int = 0

    def open(self) -> tuple[FakeMaster, HeartbeatIdentity]:
        if self.fail is not None:
            raise self.fail
        return self.master, HeartbeatIdentity(target_system=1, target_component=1)

    def close(self) -> None:
        if self.close_count == 0:
            self.master.close()
        self.close_count += 1


class ConnectionFactory:
    def __init__(self, connections: list[FakeConnection]) -> None:
        self.connections = connections
        self.calls = 0
        self._lock = threading.Lock()

    def __call__(self, config: object) -> Any:
        del config
        with self._lock:
            connection = self.connections[self.calls]
            self.calls += 1
        return connection


def make_controller(
    factory: ConnectionFactory, *, heartbeat_timeout_ms: int = 1000
) -> MavlinkFlightController:
    return MavlinkFlightController(
        make_udp_config(14550, heartbeat_timeout_ms=heartbeat_timeout_ms),
        CapabilityMatrix.load(CAPABILITIES),
        connection_factory=factory,
    )


def wait_until(predicate: Any, timeout_s: float = 1.0) -> None:
    deadline = time.monotonic() + timeout_s
    while not predicate() and time.monotonic() < deadline:
        time.sleep(0.01)
    assert predicate()


def battery_message(remaining_pct: int) -> FakeMessage:
    return FakeMessage(
        "SYS_STATUS",
        voltage_battery=12_000,
        current_battery=100,
        battery_remaining=remaining_pct,
    )


def active_receiver_count() -> int:
    return sum(
        thread.is_alive() and thread.name.startswith("cloudwing-mavlink-receiver-")
        for thread in threading.enumerate()
    )


def test_repeated_connect_reuses_single_transport_thread_and_generation() -> None:
    first = FakeConnection(FakeMaster())
    factory = ConnectionFactory([first])
    controller = make_controller(factory)
    before = active_receiver_count()
    try:
        assert controller.connect().status is OperationStatus.SUCCESS
        generation = controller.connection_generation
        assert controller.connect().status is OperationStatus.SUCCESS
        assert controller.connection_generation == generation
        assert factory.calls == 1
        assert active_receiver_count() == before + 1
    finally:
        controller.disconnect()
    assert first.master.closed
    assert active_receiver_count() == before


def test_concurrent_connect_calls_create_only_one_session() -> None:
    connection = FakeConnection(FakeMaster())
    factory = ConnectionFactory([connection])
    controller = make_controller(factory)
    try:
        with ThreadPoolExecutor(max_workers=2) as executor:
            results = list(executor.map(lambda _: controller.connect(), range(2)))
        assert all(result.status is OperationStatus.SUCCESS for result in results)
        assert factory.calls == 1
        assert controller.connection_generation == 1
        assert controller.receiver_is_alive
    finally:
        controller.disconnect()


def test_heartbeat_expiry_closes_old_transport_before_reconnect() -> None:
    first = FakeConnection(FakeMaster())
    second = FakeConnection(FakeMaster())
    factory = ConnectionFactory([first, second])
    controller = make_controller(factory, heartbeat_timeout_ms=80)
    try:
        assert controller.connect().status is OperationStatus.SUCCESS
        first_generation = controller.connection_generation
        wait_until(lambda: first.master.closed and not controller.receiver_is_alive)
        assert not controller.is_connected()
        assert controller.connect().status is OperationStatus.SUCCESS
        assert controller.connection_generation != first_generation
        assert factory.calls == 2
        assert first.master.closed
        assert controller.receiver_is_alive
    finally:
        controller.disconnect()


def test_receiver_exception_closes_transport_and_allows_reconnect() -> None:
    first = FakeConnection(FakeMaster())
    second = FakeConnection(FakeMaster())
    factory = ConnectionFactory([first, second])
    controller = make_controller(factory)
    try:
        assert controller.connect().status is OperationStatus.SUCCESS
        first.master.push(RuntimeError("controlled receive failure"))
        wait_until(lambda: first.master.closed and not controller.receiver_is_alive)
        assert controller.connect().status is OperationStatus.SUCCESS
        assert factory.calls == 2
        assert controller.receiver_is_alive
    finally:
        controller.disconnect()


def test_connection_failure_is_clean_and_next_connect_can_succeed() -> None:
    failed = FakeConnection(FakeMaster(), fail=MavlinkConnectionError("no heartbeat"))
    recovered = FakeConnection(FakeMaster())
    factory = ConnectionFactory([failed, recovered])
    controller = make_controller(factory)
    try:
        first = controller.connect()
        assert first.status is OperationStatus.TIMED_OUT
        assert first.error_code == "HEARTBEAT_TIMEOUT"
        assert failed.master.closed
        assert controller.connection_generation is None
        assert not controller.receiver_is_alive
        assert controller.connect().status is OperationStatus.SUCCESS
        assert controller.connection_generation == 1
        assert factory.calls == 2
    finally:
        controller.disconnect()


def test_disconnect_is_repeatable_and_leaves_no_receiver() -> None:
    connection = FakeConnection(FakeMaster())
    controller = make_controller(ConnectionFactory([connection]))
    assert controller.connect().status is OperationStatus.SUCCESS
    assert controller.disconnect().status is OperationStatus.SUCCESS
    assert controller.disconnect().status is OperationStatus.SUCCESS
    assert connection.master.closed
    assert not controller.receiver_is_alive
    assert controller.connection_generation is None


def test_old_generation_messages_cannot_update_new_telemetry() -> None:
    first = FakeConnection(FakeMaster())
    second = FakeConnection(FakeMaster())
    controller = make_controller(ConnectionFactory([first, second]))
    try:
        assert controller.connect().status is OperationStatus.SUCCESS
        first.master.push(battery_message(20))
        wait_until(lambda: controller.get_telemetry().data.battery_remaining_pct == 20)
        assert controller.disconnect().status is OperationStatus.SUCCESS
        assert controller.connect().status is OperationStatus.SUCCESS
        second.master.push(battery_message(80))
        wait_until(lambda: controller.get_telemetry().data.battery_remaining_pct == 80)
        first.master.push(battery_message(5))
        time.sleep(0.08)
        assert controller.get_telemetry().data.battery_remaining_pct == 80
        assert first.master.closed
        assert controller.receiver_is_alive
    finally:
        controller.disconnect()


def test_old_generation_ack_cannot_resolve_new_command() -> None:
    first = FakeConnection(FakeMaster())
    second = FakeConnection(FakeMaster())
    factory = ConnectionFactory([first, second])
    controller = MavlinkFlightController(
        make_udp_config(14550, command_ack_timeout_ms=80),
        CapabilityMatrix.load(CAPABILITIES),
        connection_factory=factory,
    )
    try:
        assert controller.connect().status is OperationStatus.SUCCESS
        assert controller.disconnect().status is OperationStatus.SUCCESS
        assert controller.connect().status is OperationStatus.SUCCESS
        with ThreadPoolExecutor(max_workers=1) as executor:
            pending = executor.submit(controller.arm)
            time.sleep(0.02)
            first.master.push(
                FakeMessage(
                    "COMMAND_ACK",
                    command=400,
                    result=0,
                    progress=255,
                    result_param2=0,
                    target_system=191,
                    target_component=190,
                )
            )
            assert pending.result(timeout=1).status is OperationStatus.TIMED_OUT
    finally:
        controller.disconnect()


def test_old_generation_heartbeat_cannot_keep_new_connection_online() -> None:
    first = FakeConnection(FakeMaster())
    second = FakeConnection(FakeMaster())
    controller = make_controller(ConnectionFactory([first, second]), heartbeat_timeout_ms=100)
    try:
        assert controller.connect().status is OperationStatus.SUCCESS
        assert controller.disconnect().status is OperationStatus.SUCCESS
        assert controller.connect().status is OperationStatus.SUCCESS
        time.sleep(0.06)
        first.master.push(
            FakeMessage(
                "HEARTBEAT",
                base_mode=0,
                custom_mode=0,
                type=2,
                autopilot=0,
            )
        )
        wait_until(lambda: second.master.closed and not controller.receiver_is_alive)
        assert not controller.is_connected()
    finally:
        controller.disconnect()
