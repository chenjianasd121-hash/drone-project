"""Parse selected standard MAVLink messages into contract telemetry fields."""

from __future__ import annotations

import math
import time
from dataclasses import replace
from typing import Any, cast

from pymavlink import mavutil

from cloudwing_agent.telemetry import TelemetryData, TelemetrySnapshot

from .models import utc_now


class TelemetryAccumulator:
    def __init__(self, timeout_ms: int, *, is_simulated: bool) -> None:
        self.timeout_ms = timeout_ms
        self.is_simulated = is_simulated
        self._data = TelemetryData(captured_at=utc_now(), is_simulated=is_simulated)
        self._received_monotonic: float | None = None
        self._received_at: str | None = None

    def update(self, message: Any) -> None:
        message_type = message.get_type()
        updates: dict[str, object] = {"captured_at": utc_now()}
        if message_type == "HEARTBEAT":
            updates["flight_mode"] = mavutil.mode_string_v10(message)
            updates["is_armed"] = bool(
                int(message.base_mode) & mavutil.mavlink.MAV_MODE_FLAG_SAFETY_ARMED
            )
        elif message_type == "SYS_STATUS":
            updates.update(self._battery_updates(message))
        elif message_type == "BATTERY_STATUS":
            updates.update(self._battery_status_updates(message))
        elif message_type == "GLOBAL_POSITION_INT":
            updates.update(self._position_updates(message))
        elif message_type == "GPS_RAW_INT":
            updates["gps_fix_type"] = int(message.fix_type)
            satellites = int(message.satellites_visible)
            updates["satellite_count"] = None if satellites == 255 else satellites
        elif message_type == "ATTITUDE":
            updates.update(
                {
                    "roll_deg": math.degrees(float(message.roll)),
                    "pitch_deg": math.degrees(float(message.pitch)),
                    "yaw_deg": math.degrees(float(message.yaw)),
                }
            )
        else:
            return
        self._data = replace(self._data, **cast(Any, updates))
        if message_type != "HEARTBEAT":
            self._received_monotonic = time.monotonic()
            self._received_at = str(updates["captured_at"])

    def snapshot(self) -> TelemetrySnapshot:
        if self._received_monotonic is None:
            return TelemetrySnapshot(
                data=self._data,
                is_fresh=False,
                age_ms=None,
                received_at=None,
            )
        age_ms = max(0, round((time.monotonic() - self._received_monotonic) * 1000))
        return TelemetrySnapshot(
            data=self._data,
            is_fresh=age_ms <= self.timeout_ms,
            age_ms=age_ms,
            received_at=self._received_at,
        )

    @staticmethod
    def _battery_updates(message: Any) -> dict[str, float | None]:
        voltage = int(message.voltage_battery)
        current = int(message.current_battery)
        remaining = int(message.battery_remaining)
        return {
            "battery_voltage_v": None if voltage == 65535 else voltage / 1000,
            "battery_current_a": None if current == -1 else current / 100,
            "battery_remaining_pct": None if remaining == -1 else float(remaining),
        }

    @staticmethod
    def _battery_status_updates(message: Any) -> dict[str, float | None]:
        cells = [int(value) for value in message.voltages if int(value) not in {0, 65535}]
        current = int(message.current_battery)
        remaining = int(message.battery_remaining)
        return {
            "battery_voltage_v": sum(cells) / 1000 if cells else None,
            "battery_current_a": None if current == -1 else current / 100,
            "battery_remaining_pct": None if remaining == -1 else float(remaining),
        }

    @staticmethod
    def _position_updates(message: Any) -> dict[str, float | None]:
        heading = int(message.hdg)
        velocity_x_m_s = float(message.vx) / 100
        velocity_y_m_s = float(message.vy) / 100
        return {
            "latitude_deg": float(message.lat) / 10_000_000,
            "longitude_deg": float(message.lon) / 10_000_000,
            "absolute_altitude_m": float(message.alt) / 1000,
            "relative_altitude_m": float(message.relative_alt) / 1000,
            "ground_speed_m_s": math.hypot(velocity_x_m_s, velocity_y_m_s),
            "vertical_speed_m_s": -float(message.vz) / 100,
            "heading_deg": None if heading == 65535 else heading / 100,
        }
