"""Small UDP MAVLink peer for protocol and timeout tests, not hardware validation."""

from __future__ import annotations

import argparse
import logging
import math
import threading
import time
from collections.abc import Mapping
from dataclasses import dataclass
from typing import Any, cast

from pymavlink import mavutil

LOGGER = logging.getLogger(__name__)


@dataclass(frozen=True, slots=True)
class ReceivedCommand:
    command: int
    params: tuple[float, float, float, float, float, float, float]
    source_system: int
    source_component: int
    target_system: int
    target_component: int
    received_at: str
    received_monotonic: float


class MavlinkUdpSimulator:
    def __init__(
        self,
        endpoint: str = "udpout:127.0.0.1:14550",
        *,
        source_system: int = 1,
        source_component: int = 1,
        ack_behaviors: Mapping[int, str] | None = None,
        heartbeat_interval_s: float = 0.2,
        telemetry_interval_s: float = 0.2,
    ) -> None:
        self.endpoint = endpoint
        self.source_system = source_system
        self.source_component = source_component
        self.ack_behaviors = dict(ack_behaviors or {})
        self.heartbeat_interval_s = heartbeat_interval_s
        self.telemetry_interval_s = telemetry_interval_s
        self.heartbeat_enabled = True
        self.telemetry_enabled = True
        self.latitude_deg = 39.9042
        self.longitude_deg = 116.4074
        self.relative_altitude_m = 12.5
        self.battery_remaining_pct = 83
        self._master: Any | None = None
        self._thread: threading.Thread | None = None
        self._stop_event = threading.Event()
        self._send_lock = threading.Lock()
        self._commands_lock = threading.Lock()
        self._received_commands: list[ReceivedCommand] = []

    @property
    def is_running(self) -> bool:
        return bool(self._thread and self._thread.is_alive())

    @property
    def received_commands(self) -> tuple[ReceivedCommand, ...]:
        with self._commands_lock:
            return tuple(self._received_commands)

    def start(self) -> None:
        if self.is_running:
            return
        self._master = mavutil.mavlink_connection(
            self.endpoint,
            source_system=self.source_system,
            source_component=self.source_component,
        )
        self._stop_event.clear()
        self._thread = threading.Thread(
            target=self._run,
            name="cloudwing-mavlink-udp-simulator",
            daemon=True,
        )
        self._thread.start()

    def stop(self) -> None:
        self._stop_event.set()
        thread, self._thread = self._thread, None
        if thread and thread is not threading.current_thread():
            thread.join(timeout=2)
        master, self._master = self._master, None
        if master is not None:
            master.close()

    def set_ack_behavior(self, command: int, behavior: str) -> None:
        allowed = {"ACCEPTED", "DENIED", "UNSUPPORTED", "FAILED", "IN_PROGRESS", "TIMEOUT"}
        if behavior not in allowed:
            raise ValueError(f"unsupported ACK behavior: {behavior}")
        self.ack_behaviors[int(command)] = behavior

    def send_heartbeat(self) -> None:
        master = self._require_master()
        with self._send_lock:
            self._send_heartbeat(master)

    def send_telemetry(self) -> None:
        master = self._require_master()
        with self._send_lock:
            self._send_telemetry(master)

    def send_command_ack(self, command: int, behavior: str = "ACCEPTED") -> None:
        master = self._require_master()
        result = self._ack_result(behavior)
        if result is None:
            return
        with self._send_lock:
            master.mav.command_ack_send(int(command), result)

    def _run(self) -> None:
        last_heartbeat = 0.0
        last_telemetry = 0.0
        while not self._stop_event.is_set():
            now = time.monotonic()
            master = self._master
            if master is None:
                return
            try:
                if self.heartbeat_enabled and now - last_heartbeat >= self.heartbeat_interval_s:
                    with self._send_lock:
                        self._send_heartbeat(master)
                    last_heartbeat = now
                if self.telemetry_enabled and now - last_telemetry >= self.telemetry_interval_s:
                    with self._send_lock:
                        self._send_telemetry(master)
                    last_telemetry = now
                message = master.recv_match(type="COMMAND_LONG", blocking=False)
                if message is not None:
                    self._handle_command(master, message)
            except ConnectionResetError:
                # Windows reports ICMP port-unreachable on udpout before udpin starts.
                # The same socket can continue once the controller listener is ready.
                time.sleep(0.02)
                continue
            except (OSError, ValueError):
                if not self._stop_event.is_set():
                    LOGGER.exception("MAVLink simulator transport failed")
                return
            time.sleep(0.01)

    @staticmethod
    def _send_heartbeat(master: Any) -> None:
        master.mav.heartbeat_send(
            mavutil.mavlink.MAV_TYPE_QUADROTOR,
            mavutil.mavlink.MAV_AUTOPILOT_GENERIC,
            mavutil.mavlink.MAV_MODE_FLAG_CUSTOM_MODE_ENABLED,
            0,
            mavutil.mavlink.MAV_STATE_ACTIVE,
        )

    def _send_telemetry(self, master: Any) -> None:
        master.mav.sys_status_send(
            0,
            0,
            0,
            0,
            12_100,
            150,
            self.battery_remaining_pct,
            0,
            0,
            0,
            0,
            0,
            0,
        )
        master.mav.global_position_int_send(
            int(time.monotonic() * 1000) & 0xFFFFFFFF,
            int(self.latitude_deg * 10_000_000),
            int(self.longitude_deg * 10_000_000),
            50_000,
            int(self.relative_altitude_m * 1000),
            120,
            40,
            -10,
            9_000,
        )
        master.mav.gps_raw_int_send(
            int(time.time() * 1_000_000),
            3,
            int(self.latitude_deg * 10_000_000),
            int(self.longitude_deg * 10_000_000),
            50_000,
            100,
            150,
            126,
            9_000,
            15,
        )
        master.mav.attitude_send(
            int(time.monotonic() * 1000) & 0xFFFFFFFF,
            math.radians(1.0),
            math.radians(-2.0),
            math.radians(90.0),
            0.0,
            0.0,
            0.0,
        )

    def _handle_command(self, master: Any, message: Any) -> None:
        command = int(message.command)
        params = cast(
            tuple[float, float, float, float, float, float, float],
            tuple(float(getattr(message, f"param{index}")) for index in range(1, 8)),
        )
        record = ReceivedCommand(
            command=command,
            params=params,
            source_system=int(message.get_srcSystem()),
            source_component=int(message.get_srcComponent()),
            target_system=int(message.target_system),
            target_component=int(message.target_component),
            received_at=self._utc_now(),
            received_monotonic=time.monotonic(),
        )
        with self._commands_lock:
            self._received_commands.append(record)
        behavior = self.ack_behaviors.get(command, "ACCEPTED")
        result = self._ack_result(behavior)
        if result is None:
            return
        with self._send_lock:
            master.mav.command_ack_send(command, result)

    @staticmethod
    def _ack_result(behavior: str) -> int | None:
        results = {
            "ACCEPTED": mavutil.mavlink.MAV_RESULT_ACCEPTED,
            "DENIED": mavutil.mavlink.MAV_RESULT_DENIED,
            "UNSUPPORTED": mavutil.mavlink.MAV_RESULT_UNSUPPORTED,
            "FAILED": mavutil.mavlink.MAV_RESULT_FAILED,
            "IN_PROGRESS": mavutil.mavlink.MAV_RESULT_IN_PROGRESS,
        }
        if behavior == "TIMEOUT":
            return None
        if behavior not in results:
            raise ValueError(f"unsupported ACK behavior: {behavior}")
        return results[behavior]

    def _require_master(self) -> Any:
        master = self._master
        if master is None:
            raise RuntimeError("MAVLink UDP simulator is not running")
        return master

    @staticmethod
    def _utc_now() -> str:
        from datetime import datetime, timezone

        return datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace(
            "+00:00", "Z"
        )


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--endpoint", default="udpout:127.0.0.1:14550")
    parser.add_argument("--log-level", default="INFO")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    logging.basicConfig(level=getattr(logging, args.log_level.upper(), logging.INFO))
    simulator = MavlinkUdpSimulator(endpoint=args.endpoint)
    simulator.start()
    print(f"[SIMULATION] MAVLink UDP simulator running at {args.endpoint}")
    try:
        while simulator.is_running:
            time.sleep(0.5)
    except KeyboardInterrupt:
        pass
    finally:
        simulator.stop()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
