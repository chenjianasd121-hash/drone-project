"""Stateful software-only FlightController implementation."""

from __future__ import annotations

import math
import threading
import time
import uuid
from collections import defaultdict, deque
from collections.abc import Iterable

from cloudwing_agent.telemetry import TelemetryData, TelemetrySnapshot

from .controller import FlightController
from .models import (
    Capability,
    OperationResult,
    OperationStatus,
    SimulatedOutcome,
    utc_now,
)


class SimulatedFlightController(FlightController):
    def __init__(
        self,
        *,
        allow_actuation: bool = False,
        delay_ms: int = 0,
        home_latitude_deg: float = 39.9042,
        home_longitude_deg: float = 116.4074,
        telemetry_timeout_ms: int = 3000,
    ) -> None:
        self._allow_actuation = allow_actuation
        self._delay_ms = max(0, delay_ms)
        self._telemetry_timeout_ms = telemetry_timeout_ms
        self._home_latitude_deg = home_latitude_deg
        self._home_longitude_deg = home_longitude_deg
        self._latitude_deg = home_latitude_deg
        self._longitude_deg = home_longitude_deg
        self._relative_altitude_m = 0.0
        self._connected = False
        self._armed = False
        self._flight_mode = "SIMULATED_IDLE"
        self._battery_remaining_pct = 100.0
        self._outcomes: dict[str, deque[SimulatedOutcome]] = defaultdict(deque)
        self._payload_results: dict[str, OperationResult] = {}
        self._payload_release_count = 0
        self._last_telemetry_monotonic: float | None = None
        self._last_telemetry_received_at: str | None = None
        self._lock = threading.RLock()

    @property
    def payload_release_count(self) -> int:
        return self._payload_release_count

    def queue_outcomes(self, action: str, outcomes: Iterable[SimulatedOutcome]) -> None:
        self._outcomes[action].extend(outcomes)

    def connect(self) -> OperationResult:
        with self._lock:
            self._connected = True
            self._flight_mode = "SIMULATED_STANDBY"
        return self._result("connect", OperationStatus.SUCCESS, "simulator connected")

    def disconnect(self) -> OperationResult:
        with self._lock:
            self._connected = False
            self._flight_mode = "SIMULATED_DISCONNECTED"
        return self._result("disconnect", OperationStatus.SUCCESS, "simulator disconnected")

    def is_connected(self) -> bool:
        return self._connected

    def set_simulation_origin(self, latitude_deg: float, longitude_deg: float) -> OperationResult:
        """Reset a grounded simulator to the frozen dispatch station, never a real FC home."""
        with self._lock:
            if not self._connected:
                return self._result(
                    "set_simulation_origin",
                    OperationStatus.REJECTED,
                    "simulator is not connected",
                    "NOT_CONNECTED",
                )
            if (
                isinstance(latitude_deg, bool)
                or isinstance(longitude_deg, bool)
                or not math.isfinite(latitude_deg)
                or not math.isfinite(longitude_deg)
                or not -90 <= latitude_deg <= 90
                or not -180 <= longitude_deg <= 180
            ):
                return self._result(
                    "set_simulation_origin",
                    OperationStatus.REJECTED,
                    "invalid WGS84 simulation origin",
                    "INVALID_ARGUMENT",
                )
            if self._armed or self._relative_altitude_m > 0:
                return self._result(
                    "set_simulation_origin",
                    OperationStatus.REJECTED,
                    "simulator must be grounded and disarmed",
                    "SIMULATION_NOT_IDLE",
                )
            self._home_latitude_deg = self._latitude_deg = latitude_deg
            self._home_longitude_deg = self._longitude_deg = longitude_deg
            self._relative_altitude_m = 0.0
            self._flight_mode = "SIMULATED_STANDBY"
        return self._result(
            "set_simulation_origin", OperationStatus.SUCCESS, "simulation origin configured"
        )

    def get_capabilities(self) -> dict[str, Capability]:
        names = (
            "connect",
            "telemetry",
            "arm",
            "disarm",
            "takeoff",
            "goto_position",
            "move_relative",
            "hover",
            "return_home",
            "land",
            "release_payload",
            "abort_current_action",
        )
        return {
            name: Capability(
                name=name,
                status="SIMULATOR_VERIFIED",
                details={"status": "SIMULATOR_VERIFIED", "is_simulated": True},
            )
            for name in names
        }

    def get_telemetry(self) -> TelemetrySnapshot:
        now = utc_now()
        monotonic_now = time.monotonic()
        self._last_telemetry_monotonic = monotonic_now
        self._last_telemetry_received_at = now
        data = TelemetryData(
            captured_at=now,
            latitude_deg=self._latitude_deg,
            longitude_deg=self._longitude_deg,
            relative_altitude_m=self._relative_altitude_m,
            absolute_altitude_m=None,
            ground_speed_m_s=0.0,
            vertical_speed_m_s=0.0,
            heading_deg=0.0,
            roll_deg=0.0,
            pitch_deg=0.0,
            yaw_deg=0.0,
            battery_voltage_v=16.0,
            battery_current_a=0.0,
            battery_remaining_pct=self._battery_remaining_pct,
            flight_mode=self._flight_mode,
            is_armed=self._armed,
            gps_fix_type=3,
            satellite_count=16,
            rtk_status=None,
            optical_flow_status=None,
            is_simulated=True,
        )
        return TelemetrySnapshot(data=data, is_fresh=True, age_ms=0, received_at=now)

    def arm(self) -> OperationResult:
        guard = self._guard("arm")
        if guard:
            return guard
        result = self._apply_outcome("arm")
        if result.status is OperationStatus.SUCCESS:
            self._armed = True
            self._flight_mode = "SIMULATED_ARMED"
        return result

    def disarm(self) -> OperationResult:
        guard = self._guard("disarm")
        if guard:
            return guard
        if self._relative_altitude_m > 0:
            return self._result(
                "disarm",
                OperationStatus.REJECTED,
                "simulator rejects disarm while airborne",
                "SIMULATED_AIRBORNE_DISARM_REJECTED",
            )
        result = self._apply_outcome("disarm")
        if result.status is OperationStatus.SUCCESS:
            self._armed = False
            self._flight_mode = "SIMULATED_STANDBY"
        return result

    def takeoff(self, altitude_m: float) -> OperationResult:
        guard = self._guard("takeoff")
        if guard:
            return guard
        if altitude_m <= 0:
            return self._result(
                "takeoff",
                OperationStatus.REJECTED,
                "altitude_m must be positive",
                "INVALID_ARGUMENT",
            )
        if not self._armed:
            return self._result(
                "takeoff", OperationStatus.REJECTED, "simulator is not armed", "NOT_ARMED"
            )
        result = self._apply_outcome("takeoff", {"altitude_m": altitude_m})
        if result.status is OperationStatus.SUCCESS:
            self._relative_altitude_m = altitude_m
            self._flight_mode = "SIMULATED_AIRBORNE"
        return result

    def goto_position(
        self, latitude_deg: float, longitude_deg: float, relative_altitude_m: float
    ) -> OperationResult:
        guard = self._guard("goto_position")
        if guard:
            return guard
        if not -90 <= latitude_deg <= 90 or not -180 <= longitude_deg <= 180:
            return self._result(
                "goto_position",
                OperationStatus.REJECTED,
                "invalid WGS84 position",
                "INVALID_ARGUMENT",
            )
        result = self._apply_outcome(
            "goto_position",
            {
                "latitude_deg": latitude_deg,
                "longitude_deg": longitude_deg,
                "relative_altitude_m": relative_altitude_m,
            },
        )
        if result.status is OperationStatus.SUCCESS:
            self._latitude_deg = latitude_deg
            self._longitude_deg = longitude_deg
            self._relative_altitude_m = max(0.0, relative_altitude_m)
            self._flight_mode = "SIMULATED_NAVIGATION"
        return result

    def move_relative(
        self, offset_x_m: float, offset_y_m: float, offset_z_m: float
    ) -> OperationResult:
        guard = self._guard("move_relative")
        if guard:
            return guard
        result = self._apply_outcome(
            "move_relative",
            {"offset_x_m": offset_x_m, "offset_y_m": offset_y_m, "offset_z_m": offset_z_m},
        )
        if result.status is OperationStatus.SUCCESS:
            earth_radius_m = 6_378_137.0
            self._latitude_deg += math.degrees(offset_x_m / earth_radius_m)
            longitude_scale = max(math.cos(math.radians(self._latitude_deg)), 1e-6)
            self._longitude_deg += math.degrees(offset_y_m / (earth_radius_m * longitude_scale))
            self._relative_altitude_m = max(0.0, self._relative_altitude_m - offset_z_m)
            self._flight_mode = "SIMULATED_POSITION_ADJUST"
        return result

    def hover(self) -> OperationResult:
        guard = self._guard("hover")
        if guard:
            return guard
        result = self._apply_outcome("hover")
        if result.status is OperationStatus.SUCCESS:
            self._flight_mode = "SIMULATED_HOVER"
        return result

    def return_home(self) -> OperationResult:
        guard = self._guard("return_home")
        if guard:
            return guard
        result = self._apply_outcome("return_home")
        if result.status is OperationStatus.SUCCESS:
            self._latitude_deg = self._home_latitude_deg
            self._longitude_deg = self._home_longitude_deg
            self._flight_mode = "SIMULATED_RETURN_HOME"
        return result

    def land(self) -> OperationResult:
        guard = self._guard("land")
        if guard:
            return guard
        result = self._apply_outcome("land")
        if result.status is OperationStatus.SUCCESS:
            self._relative_altitude_m = 0.0
            self._flight_mode = "SIMULATED_LANDED"
        return result

    def release_payload(
        self, mission_id: str | None = None, idempotency_key: str | None = None
    ) -> OperationResult:
        guard = self._guard("release_payload")
        if guard:
            return guard
        key = idempotency_key or (f"{mission_id}:DROP" if mission_id else None)
        if not key:
            return self._result(
                "release_payload",
                OperationStatus.REJECTED,
                "mission_id or idempotency_key is required",
                "IDEMPOTENCY_KEY_REQUIRED",
            )
        if key in self._payload_results:
            previous = self._payload_results[key]
            return self._result(
                "release_payload",
                OperationStatus.REJECTED,
                "payload release already attempted for this idempotency key",
                "DUPLICATE_PAYLOAD_RELEASE",
                raw_result={"original_request_id": previous.request_id},
            )
        result = self._apply_outcome("release_payload", {"idempotency_key": key})
        self._payload_results[key] = result
        if result.status is OperationStatus.SUCCESS:
            self._payload_release_count += 1
            self._flight_mode = "SIMULATED_PAYLOAD_RELEASED"
        return result

    def abort_current_action(self) -> OperationResult:
        guard = self._guard("abort_current_action")
        if guard:
            return guard
        result = self._apply_outcome("abort_current_action")
        if result.status is OperationStatus.SUCCESS:
            self._flight_mode = "SIMULATED_ABORTED"
        return result

    def _guard(self, action: str) -> OperationResult | None:
        if not self._connected:
            return self._result(
                action, OperationStatus.FAILED, "simulator is not connected", "NOT_CONNECTED"
            )
        if not self._allow_actuation:
            return self._result(
                action,
                OperationStatus.SAFETY_BLOCKED,
                "simulated actuation is disabled; enable it explicitly for a test",
                "ACTUATION_DISABLED",
            )
        return None

    def _apply_outcome(
        self, action: str, raw_command: dict[str, object] | None = None
    ) -> OperationResult:
        if self._delay_ms:
            time.sleep(self._delay_ms / 1000)
        outcome = (
            self._outcomes[action].popleft() if self._outcomes[action] else SimulatedOutcome.SUCCESS
        )
        mapping = {
            SimulatedOutcome.SUCCESS: (OperationStatus.SUCCESS, None, "simulated action completed"),
            SimulatedOutcome.FAILED: (
                OperationStatus.FAILED,
                "SIMULATED_FAILURE",
                "simulated failure",
            ),
            SimulatedOutcome.REJECTED: (
                OperationStatus.REJECTED,
                "SIMULATED_REJECTION",
                "simulated rejection",
            ),
            SimulatedOutcome.TIMED_OUT: (
                OperationStatus.TIMED_OUT,
                "SIMULATED_TIMEOUT",
                "simulated timeout",
            ),
        }
        status, error_code, message = mapping[outcome]
        return self._result(action, status, message, error_code, raw_command=raw_command)

    @staticmethod
    def _result(
        action: str,
        status: OperationStatus,
        message: str,
        error_code: str | None = None,
        *,
        raw_command: dict[str, object] | None = None,
        raw_result: dict[str, object] | None = None,
    ) -> OperationResult:
        now = utc_now()
        completed_at = now if status not in {OperationStatus.IN_PROGRESS} else None
        return OperationResult(
            request_id=str(uuid.uuid4()),
            action=action,
            status=status,
            error_code=error_code,
            message=message,
            sent_at=now,
            acknowledged_at=now,
            completed_at=completed_at,
            raw_command=dict(raw_command) if raw_command else None,
            raw_result=dict(raw_result) if raw_result else {"is_simulated": True},
        )
