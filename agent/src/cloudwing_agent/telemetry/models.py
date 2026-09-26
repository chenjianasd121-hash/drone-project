"""MAVLink-free telemetry objects matching the shared domain contract."""

from __future__ import annotations

from dataclasses import asdict, dataclass
from typing import Any


@dataclass(frozen=True, slots=True)
class TelemetryData:
    captured_at: str
    latitude_deg: float | None = None
    longitude_deg: float | None = None
    relative_altitude_m: float | None = None
    absolute_altitude_m: float | None = None
    ground_speed_m_s: float | None = None
    vertical_speed_m_s: float | None = None
    heading_deg: float | None = None
    roll_deg: float | None = None
    pitch_deg: float | None = None
    yaw_deg: float | None = None
    battery_voltage_v: float | None = None
    battery_current_a: float | None = None
    battery_remaining_pct: float | None = None
    flight_mode: str | None = None
    is_armed: bool | None = None
    gps_fix_type: int | None = None
    satellite_count: int | None = None
    rtk_status: str | None = None
    optical_flow_status: str | None = None
    is_simulated: bool = False

    def to_dict(self) -> dict[str, Any]:
        return asdict(self)


@dataclass(frozen=True, slots=True)
class TelemetrySnapshot:
    data: TelemetryData
    is_fresh: bool
    age_ms: int | None
    received_at: str | None

