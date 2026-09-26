from __future__ import annotations

import math
import time
from types import SimpleNamespace

from cloudwing_agent.flight.telemetry_parser import TelemetryAccumulator


def message(message_type: str, **values: object) -> SimpleNamespace:
    return SimpleNamespace(get_type=lambda: message_type, **values)


def test_position_battery_gps_and_attitude_are_normalized() -> None:
    accumulator = TelemetryAccumulator(1000, is_simulated=False)
    accumulator.update(
        message(
            "GLOBAL_POSITION_INT",
            lat=301234567,
            lon=1207654321,
            alt=123_456,
            relative_alt=12_300,
            vx=300,
            vy=400,
            vz=-50,
            hdg=9_000,
        )
    )
    accumulator.update(
        message("SYS_STATUS", voltage_battery=12_100, current_battery=250, battery_remaining=80)
    )
    accumulator.update(message("GPS_RAW_INT", fix_type=5, satellites_visible=18))
    accumulator.update(message("ATTITUDE", roll=0.1, pitch=-0.2, yaw=math.pi / 2))
    snapshot = accumulator.snapshot()
    assert snapshot.is_fresh
    assert snapshot.data.latitude_deg == 30.1234567
    assert snapshot.data.longitude_deg == 120.7654321
    assert snapshot.data.ground_speed_m_s == 5.0
    assert snapshot.data.vertical_speed_m_s == 0.5
    assert snapshot.data.heading_deg == 90.0
    assert snapshot.data.battery_voltage_v == 12.1
    assert snapshot.data.battery_current_a == 2.5
    assert snapshot.data.battery_remaining_pct == 80.0
    assert snapshot.data.gps_fix_type == 5
    assert snapshot.data.satellite_count == 18
    assert snapshot.data.yaw_deg == 90.0
    assert snapshot.data.is_simulated is False


def test_unknown_telemetry_values_remain_none() -> None:
    accumulator = TelemetryAccumulator(1000, is_simulated=False)
    accumulator.update(
        message("SYS_STATUS", voltage_battery=65535, current_battery=-1, battery_remaining=-1)
    )
    data = accumulator.snapshot().data
    assert data.battery_voltage_v is None
    assert data.battery_current_a is None
    assert data.battery_remaining_pct is None


def test_telemetry_becomes_stale() -> None:
    accumulator = TelemetryAccumulator(20, is_simulated=False)
    accumulator.update(
        message("SYS_STATUS", voltage_battery=12_000, current_battery=100, battery_remaining=90)
    )
    time.sleep(0.04)
    snapshot = accumulator.snapshot()
    assert not snapshot.is_fresh
    assert snapshot.age_ms is not None and snapshot.age_ms >= 20

