"""pymavlink-backed FlightController with fail-closed session management."""

from __future__ import annotations

import logging
import threading
import time
import uuid
from collections.abc import Callable
from dataclasses import dataclass, field
from typing import Any

from pymavlink import mavutil

from cloudwing_agent.config import AgentConfig
from cloudwing_agent.telemetry import TelemetrySnapshot

from .capabilities import CapabilityMatrix
from .command_tracker import CommandAlreadyPendingError, CommandTracker
from .connection import HeartbeatIdentity, MavlinkConnection, MavlinkConnectionError
from .controller import FlightController
from .models import Capability, OperationResult, OperationStatus, utc_now
from .telemetry_parser import TelemetryAccumulator

LOGGER = logging.getLogger(__name__)


@dataclass(slots=True)
class _ConnectionSession:
    generation: int
    connection: MavlinkConnection
    master: Any
    identity: HeartbeatIdentity
    tracker: CommandTracker
    telemetry: TelemetryAccumulator
    last_heartbeat_monotonic: float
    stop_event: threading.Event = field(default_factory=threading.Event)
    receiver_thread: threading.Thread | None = None
    failure_reason: str | None = None


@dataclass(frozen=True, slots=True)
class _CommandExecution:
    result: OperationResult
    sent: bool
    sent_monotonic: float | None
    finished_at: str


class MavlinkFlightController(FlightController):
    def __init__(
        self,
        config: AgentConfig,
        capability_matrix: CapabilityMatrix | None = None,
        connection_factory: Callable[[AgentConfig], MavlinkConnection] | None = None,
    ) -> None:
        config.validate()
        self.config = config
        self._capabilities = capability_matrix or CapabilityMatrix.load(config.capabilities_file())
        self._connection_factory = connection_factory or MavlinkConnection
        self._session: _ConnectionSession | None = None
        self._generation = 0
        self._lifecycle_lock = threading.RLock()
        self._empty_telemetry = self._new_telemetry_accumulator()
        self._payload_attempts: set[str] = set()
        self._payload_lock = threading.Lock()

    @property
    def target_system(self) -> int | None:
        with self._lifecycle_lock:
            return self._session.identity.target_system if self._session else None

    @property
    def target_component(self) -> int | None:
        with self._lifecycle_lock:
            return self._session.identity.target_component if self._session else None

    @property
    def connection_generation(self) -> int | None:
        with self._lifecycle_lock:
            return self._session.generation if self._session else None

    @property
    def receiver_is_alive(self) -> bool:
        with self._lifecycle_lock:
            thread = self._session.receiver_thread if self._session else None
            return bool(thread and thread.is_alive())

    def connect(self) -> OperationResult:
        with self._lifecycle_lock:
            active = self._session
            if active is not None and self._session_is_connected(active):
                return self._result(
                    "connect",
                    OperationStatus.SUCCESS,
                    "MAVLink connection is already active",
                    raw_result={"generation": active.generation},
                )
            if active is not None and not self._stop_session(active):
                return self._result(
                    "connect",
                    OperationStatus.FAILED,
                    "previous MAVLink receiver did not stop; reconnect was blocked",
                    "RECEIVER_STOP_TIMEOUT",
                    raw_result={"generation": active.generation},
                )
            if self.config.run_mode == "hardware":
                LOGGER.warning(
                    "[HARDWARE] Real serial mode selected. Propellers must be removed during "
                    "first-stage tests; actuation remains controlled by allow_actuation and "
                    "HARDWARE_VERIFIED capabilities."
                )
            connection: MavlinkConnection | None = None
            try:
                connection = self._connection_factory(self.config)
                master, identity = connection.open()
            except MavlinkConnectionError as exc:
                if connection is not None:
                    self._close_connection(connection)
                self._session = None
                return self._result(
                    "connect",
                    OperationStatus.TIMED_OUT,
                    str(exc),
                    "HEARTBEAT_TIMEOUT",
                )
            except Exception as exc:
                if connection is not None:
                    self._close_connection(connection)
                self._session = None
                LOGGER.exception("MAVLink connection setup failed")
                return self._result(
                    "connect",
                    OperationStatus.FAILED,
                    str(exc),
                    "CONNECTION_FAILED",
                )

            assert connection is not None

            self._generation += 1
            session = _ConnectionSession(
                generation=self._generation,
                connection=connection,
                master=master,
                identity=identity,
                tracker=CommandTracker(),
                telemetry=self._new_telemetry_accumulator(),
                last_heartbeat_monotonic=self._monotonic(),
            )
            thread = threading.Thread(
                target=self._receive_loop,
                args=(session,),
                name=f"cloudwing-mavlink-receiver-{session.generation}",
                daemon=True,
            )
            session.receiver_thread = thread
            self._session = session
            try:
                thread.start()
            except Exception as exc:
                self._session = None
                session.stop_event.set()
                session.tracker.cancel_all()
                self._close_connection(connection)
                return self._result(
                    "connect",
                    OperationStatus.FAILED,
                    str(exc),
                    "RECEIVER_START_FAILED",
                )
            return self._result(
                "connect",
                OperationStatus.SUCCESS,
                "HEARTBEAT discovered",
                raw_result={
                    "target_system": identity.target_system,
                    "target_component": identity.target_component,
                    "generation": session.generation,
                    "run_mode": self.config.run_mode,
                    "connection_type": self.config.connection_type,
                },
            )

    def disconnect(self) -> OperationResult:
        with self._lifecycle_lock:
            session = self._session
            if session is not None and not self._stop_session(session):
                return self._result(
                    "disconnect",
                    OperationStatus.FAILED,
                    "MAVLink receiver did not stop after transport close",
                    "RECEIVER_STOP_TIMEOUT",
                    raw_result={"generation": session.generation},
                )
            self._session = None
        return self._result("disconnect", OperationStatus.SUCCESS, "MAVLink connection closed")

    def is_connected(self) -> bool:
        with self._lifecycle_lock:
            session = self._session
            if session is None:
                return False
            if self._session_is_connected(session):
                return True
            self._stop_session(session)
            return False

    def get_capabilities(self) -> dict[str, Capability]:
        return self._capabilities.all()

    def get_telemetry(self) -> TelemetrySnapshot:
        with self._lifecycle_lock:
            telemetry = self._session.telemetry if self._session else self._empty_telemetry
        return telemetry.snapshot()

    def arm(self) -> OperationResult:
        return self._send_command_long(
            action="arm",
            command=mavutil.mavlink.MAV_CMD_COMPONENT_ARM_DISARM,
            params=(1.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0),
        )

    def disarm(self) -> OperationResult:
        return self._send_command_long(
            action="arm",
            command=mavutil.mavlink.MAV_CMD_COMPONENT_ARM_DISARM,
            params=(0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0),
            result_action="disarm",
        )

    def takeoff(self, altitude_m: float) -> OperationResult:
        if altitude_m <= 0:
            return self._result(
                "takeoff",
                OperationStatus.REJECTED,
                "altitude_m must be positive",
                "INVALID_ARGUMENT",
            )
        return self._send_command_long(
            action="takeoff",
            command=mavutil.mavlink.MAV_CMD_NAV_TAKEOFF,
            params=(0.0, 0.0, 0.0, float("nan"), 0.0, 0.0, altitude_m),
        )

    def goto_position(
        self, latitude_deg: float, longitude_deg: float, relative_altitude_m: float
    ) -> OperationResult:
        guard = self._guard_action("goto_position")
        if guard:
            return guard
        return self._result(
            "goto_position",
            OperationStatus.NOT_SUPPORTED,
            "DUP Mini mission/setpoint mapping and completion criteria are not yet verified",
            "IMPLEMENTATION_NOT_VERIFIED",
            raw_command={
                "latitude_deg": latitude_deg,
                "longitude_deg": longitude_deg,
                "relative_altitude_m": relative_altitude_m,
            },
        )

    def move_relative(
        self, offset_x_m: float, offset_y_m: float, offset_z_m: float
    ) -> OperationResult:
        return self._unsupported_action(
            "move_relative",
            {
                "offset_x_m": offset_x_m,
                "offset_y_m": offset_y_m,
                "offset_z_m": offset_z_m,
            },
        )

    def hover(self) -> OperationResult:
        return self._unsupported_action("hover")

    def return_home(self) -> OperationResult:
        return self._send_command_long(
            action="return_home",
            command=mavutil.mavlink.MAV_CMD_NAV_RETURN_TO_LAUNCH,
            params=(0.0, 0.0, 0.0, 0.0, 0.0, 0.0, 0.0),
        )

    def land(self) -> OperationResult:
        return self._send_command_long(
            action="land",
            command=mavutil.mavlink.MAV_CMD_NAV_LAND,
            params=(0.0, 0.0, 0.0, float("nan"), 0.0, 0.0, 0.0),
        )

    def release_payload(
        self, mission_id: str | None = None, idempotency_key: str | None = None
    ) -> OperationResult:
        key = idempotency_key or (f"{mission_id}:DROP" if mission_id else None)
        if key is None:
            return self._result(
                "release_payload",
                OperationStatus.REJECTED,
                "mission_id or idempotency_key is required",
                "IDEMPOTENCY_KEY_REQUIRED",
            )
        configured = self._payload_configuration()
        if isinstance(configured, OperationResult):
            return configured
        channel, release_pwm, hold_ms, reset_pwm = configured
        if channel in self.config.motor_pwm_channels:
            return self._result(
                "release_payload",
                OperationStatus.SAFETY_BLOCKED,
                "payload PWM channel conflicts with a configured motor channel",
                "PAYLOAD_PWM_MOTOR_CONFLICT",
            )
        guard = self._guard_action("release_payload")
        if guard:
            return guard
        session = self._active_session()
        if session is None:
            return self._result(
                "release_payload",
                OperationStatus.FAILED,
                "MAVLink is not connected",
                "NOT_CONNECTED",
            )
        with self._payload_lock:
            if key in self._payload_attempts:
                return self._result(
                    "release_payload",
                    OperationStatus.REJECTED,
                    "payload release was already attempted for this idempotency key",
                    "DUPLICATE_PAYLOAD_RELEASE",
                    raw_result={"idempotency_key": key, "mechanical_result": "UNKNOWN"},
                )
            # Registration happens before the first PWM send. Unknown outcomes are not retried.
            self._payload_attempts.add(key)

        request_id = str(uuid.uuid4())
        hold_s = hold_ms / 1000
        ack_timeout_s = self.config.command_ack_timeout_ms / 1000
        release_ack_wait_s = min(hold_s, ack_timeout_s)
        release = self._execute_command_long(
            session=session,
            action="release_payload.release",
            command=mavutil.mavlink.MAV_CMD_DO_SET_SERVO,
            params=(float(channel), float(release_pwm), 0.0, 0.0, 0.0, 0.0, 0.0),
            timeout_s=release_ack_wait_s,
            timeout_message=(
                "release COMMAND_ACK was not received before the configured reset deadline"
                if hold_s < ack_timeout_s
                else "release COMMAND_ACK was not received before timeout"
            ),
            raw_extra={"idempotency_key": key, "phase": "release"},
        )
        hold_started_at = release.result.sent_at
        hold_completed_at: str | None = None
        observed_hold_ms: int | None = None
        reset: _CommandExecution | None = None
        if release.sent and release.sent_monotonic is not None:
            remaining_s = release.sent_monotonic + hold_s - self._monotonic()
            if remaining_s > 0:
                time.sleep(remaining_s)
            hold_completed_at = utc_now()
            observed_hold_ms = round((self._monotonic() - release.sent_monotonic) * 1000)
            reset = self._execute_command_long(
                session=session,
                action="release_payload.reset",
                command=mavutil.mavlink.MAV_CMD_DO_SET_SERVO,
                params=(float(channel), float(reset_pwm), 0.0, 0.0, 0.0, 0.0, 0.0),
                timeout_s=ack_timeout_s,
                timeout_message="reset COMMAND_ACK was not received before timeout",
                raw_extra={"idempotency_key": key, "phase": "reset"},
            )

        status, error_code, message = self._payload_result_summary(release, reset)
        final_at = reset.finished_at if reset is not None else release.finished_at
        reset_acknowledged_at = reset.result.acknowledged_at if reset else None
        raw_result: dict[str, object] = {
            "idempotency_key": key,
            "generation": session.generation,
            "mechanical_result": "UNKNOWN",
            "release_sent": release.sent,
            "reset_sent": bool(reset and reset.sent),
            "release": release.result.to_dict(),
            "reset": reset.result.to_dict() if reset else None,
            "timing": {
                "configured_hold_ms": hold_ms,
                "release_sent_at": release.result.sent_at,
                "release_finished_at": release.finished_at,
                "hold_started_at": hold_started_at,
                "hold_completed_at": hold_completed_at,
                "observed_hold_ms": observed_hold_ms,
                "reset_sent_at": reset.result.sent_at if reset else None,
                "reset_finished_at": reset.finished_at if reset else None,
            },
        }
        return OperationResult(
            request_id=request_id,
            action="release_payload",
            status=status,
            error_code=error_code,
            message=message,
            sent_at=release.result.sent_at,
            acknowledged_at=reset_acknowledged_at,
            completed_at=None if status is OperationStatus.IN_PROGRESS else final_at,
            raw_command={
                "command": int(mavutil.mavlink.MAV_CMD_DO_SET_SERVO),
                "payload_pwm_channel": channel,
                "payload_release_pwm_us": release_pwm,
                "payload_release_hold_ms": hold_ms,
                "payload_reset_pwm_us": reset_pwm,
                "idempotency_key": key,
            },
            raw_result=raw_result,
        )

    def abort_current_action(self) -> OperationResult:
        return self._unsupported_action("abort_current_action")

    def _payload_configuration(
        self,
    ) -> tuple[int, int, int, int] | OperationResult:
        values = (
            self.config.payload_pwm_channel,
            self.config.payload_release_pwm_us,
            self.config.payload_release_hold_ms,
            self.config.payload_reset_pwm_us,
        )
        if any(value is None for value in values):
            return self._result(
                "release_payload",
                OperationStatus.SAFETY_BLOCKED,
                "payload PWM channel, release value, hold time, and reset value must be "
                "explicitly configured",
                "PAYLOAD_PWM_NOT_CONFIGURED",
            )
        channel, release_pwm, hold_ms, reset_pwm = values
        assert channel is not None
        assert release_pwm is not None
        assert hold_ms is not None
        assert reset_pwm is not None
        return channel, release_pwm, hold_ms, reset_pwm

    def _unsupported_action(
        self, action: str, raw_command: dict[str, object] | None = None
    ) -> OperationResult:
        guard = self._guard_action(action)
        if guard:
            return guard
        return self._result(
            action,
            OperationStatus.NOT_SUPPORTED,
            f"{action} has no verified DUP Mini command mapping",
            "IMPLEMENTATION_NOT_VERIFIED",
            raw_command=raw_command,
        )

    def _guard_action(self, action: str) -> OperationResult | None:
        capability = self._capabilities.get(action)
        if capability.status in {"UNKNOWN", "NOT_SUPPORTED"}:
            return self._result(
                action,
                OperationStatus.NOT_SUPPORTED,
                f"{action} capability is {capability.status}",
                "CAPABILITY_NOT_SUPPORTED",
            )
        if not self.config.allow_actuation:
            return self._result(
                action,
                OperationStatus.SAFETY_BLOCKED,
                "allow_actuation is false",
                "ACTUATION_DISABLED",
            )
        if self.config.run_mode == "hardware" and capability.status != "HARDWARE_VERIFIED":
            return self._result(
                action,
                OperationStatus.NOT_SUPPORTED,
                f"{action} is {capability.status}; hardware mode requires HARDWARE_VERIFIED",
                "CAPABILITY_NOT_HARDWARE_VERIFIED",
            )
        if not self.is_connected():
            return self._result(
                action,
                OperationStatus.FAILED,
                "MAVLink heartbeat is missing or stale",
                "NOT_CONNECTED",
            )
        return None

    def _send_command_long(
        self,
        *,
        action: str,
        command: int,
        params: tuple[float, float, float, float, float, float, float],
        result_action: str | None = None,
    ) -> OperationResult:
        public_action = result_action or action
        guard = self._guard_action(action)
        if guard:
            return self._rename_result(guard, public_action) if public_action != action else guard
        session = self._active_session()
        if session is None:
            return self._result(
                public_action,
                OperationStatus.FAILED,
                "MAVLink is not connected",
                "NOT_CONNECTED",
            )
        execution = self._execute_command_long(
            session=session,
            action=public_action,
            command=command,
            params=params,
            timeout_s=self.config.command_ack_timeout_ms / 1000,
            timeout_message="COMMAND_ACK was not received before timeout",
        )
        return execution.result

    def _execute_command_long(
        self,
        *,
        session: _ConnectionSession,
        action: str,
        command: int,
        params: tuple[float, float, float, float, float, float, float],
        timeout_s: float,
        timeout_message: str,
        raw_extra: dict[str, object] | None = None,
    ) -> _CommandExecution:
        request_id = str(uuid.uuid4())
        identity = session.identity
        raw_command: dict[str, object] = {
            "command": int(command),
            "params": list(params),
            "generation": session.generation,
            "target_system": identity.target_system,
            "target_component": identity.target_component,
        }
        if raw_extra:
            raw_command.update(raw_extra)
        if session.stop_event.is_set():
            result = self._result(
                action,
                OperationStatus.FAILED,
                "MAVLink connection generation is no longer active",
                "CONNECTION_CLOSED",
                request_id=request_id,
                raw_command=raw_command,
            )
            return _CommandExecution(result, False, None, utc_now())
        try:
            session.tracker.begin(
                int(command), identity.target_system, identity.target_component
            )
        except CommandAlreadyPendingError as exc:
            result = self._result(
                action,
                OperationStatus.REJECTED,
                str(exc),
                "COMMAND_ALREADY_PENDING",
                request_id=request_id,
                raw_command=raw_command,
            )
            return _CommandExecution(result, False, None, utc_now())

        attempted_at = utc_now()
        try:
            session.master.mav.command_long_send(
                identity.target_system,
                identity.target_component,
                int(command),
                0,
                *params,
            )
        except Exception as exc:
            session.tracker.cancel(
                int(command), identity.target_system, identity.target_component
            )
            finished_at = utc_now()
            result = OperationResult(
                request_id=request_id,
                action=action,
                status=OperationStatus.FAILED,
                error_code="COMMAND_SEND_FAILED",
                message=str(exc),
                sent_at=None,
                acknowledged_at=None,
                completed_at=finished_at,
                raw_command={**raw_command, "send_attempted_at": attempted_at},
                raw_result={"command_sent": False},
            )
            return _CommandExecution(result, False, None, finished_at)

        sent_monotonic = self._monotonic()
        sent_at = utc_now()
        ack = session.tracker.wait(
            int(command),
            identity.target_system,
            identity.target_component,
            timeout_s,
        )
        finished_at = utc_now()
        if ack is None:
            connection_closed = session.stop_event.is_set()
            result = OperationResult(
                request_id=request_id,
                action=action,
                status=(OperationStatus.FAILED if connection_closed else OperationStatus.TIMED_OUT),
                error_code=("CONNECTION_CLOSED" if connection_closed else "COMMAND_ACK_TIMEOUT"),
                message=(
                    "MAVLink connection closed while waiting for COMMAND_ACK"
                    if connection_closed
                    else timeout_message
                ),
                sent_at=sent_at,
                acknowledged_at=None,
                completed_at=finished_at,
                raw_command=raw_command,
                raw_result={"command_sent": True, "ack_is_completion": False},
            )
            return _CommandExecution(result, True, sent_monotonic, finished_at)

        status, error_code, message = self._map_ack_result(ack.result)
        result = OperationResult(
            request_id=request_id,
            action=action,
            status=status,
            error_code=error_code,
            message=message,
            sent_at=sent_at,
            acknowledged_at=ack.received_at,
            completed_at=None if status is OperationStatus.IN_PROGRESS else ack.received_at,
            raw_command=raw_command,
            raw_result={
                "command": ack.command_id,
                "result": ack.result,
                "progress": ack.progress,
                "result_param2": ack.result_param2,
                "source_system": ack.source_system,
                "source_component": ack.source_component,
                "ack_target_system": ack.target_system,
                "ack_target_component": ack.target_component,
                "command_sent": True,
                "ack_is_completion": False,
            },
        )
        return _CommandExecution(result, True, sent_monotonic, finished_at)

    @staticmethod
    def _payload_result_summary(
        release: _CommandExecution, reset: _CommandExecution | None
    ) -> tuple[OperationStatus, str | None, str]:
        suffix = " Mechanical payload delivery remains unknown."
        if not release.sent:
            return (
                release.result.status,
                release.result.error_code,
                f"Release PWM was not sent; reset PWM was not sent.{suffix}",
            )
        if reset is None or not reset.sent:
            return (
                OperationStatus.FAILED,
                "PAYLOAD_RESET_NOT_SENT",
                f"Release PWM was sent, but reset PWM could not be sent.{suffix}",
            )
        if release.result.status is not OperationStatus.IN_PROGRESS:
            message = (
                f"Release PWM result was {release.result.status.value}; reset was attempted."
                f"{suffix}"
            )
            return (
                release.result.status,
                release.result.error_code,
                message,
            )
        if reset.result.status is not OperationStatus.IN_PROGRESS:
            return (
                reset.result.status,
                reset.result.error_code,
                f"Release PWM was accepted, but reset result was "
                f"{reset.result.status.value}.{suffix}",
            )
        return (
            OperationStatus.IN_PROGRESS,
            None,
            "Release and reset commands were accepted; mechanical payload delivery remains "
            "unknown.",
        )

    @staticmethod
    def _map_ack_result(result: int) -> tuple[OperationStatus, str | None, str]:
        mav = mavutil.mavlink
        mapping = {
            mav.MAV_RESULT_ACCEPTED: (
                OperationStatus.IN_PROGRESS,
                None,
                "flight controller accepted the command; action completion is not yet proven",
            ),
            mav.MAV_RESULT_TEMPORARILY_REJECTED: (
                OperationStatus.REJECTED,
                "MAV_RESULT_TEMPORARILY_REJECTED",
                "flight controller temporarily rejected the command",
            ),
            mav.MAV_RESULT_DENIED: (
                OperationStatus.REJECTED,
                "MAV_RESULT_DENIED",
                "flight controller denied the command",
            ),
            mav.MAV_RESULT_UNSUPPORTED: (
                OperationStatus.NOT_SUPPORTED,
                "MAV_RESULT_UNSUPPORTED",
                "flight controller reported the command as unsupported",
            ),
            mav.MAV_RESULT_FAILED: (
                OperationStatus.FAILED,
                "MAV_RESULT_FAILED",
                "flight controller reported command failure",
            ),
            mav.MAV_RESULT_IN_PROGRESS: (
                OperationStatus.IN_PROGRESS,
                None,
                "flight controller reported command execution in progress",
            ),
        }
        return mapping.get(
            result,
            (
                OperationStatus.FAILED,
                "MAV_RESULT_UNKNOWN",
                f"unrecognized COMMAND_ACK result: {result}",
            ),
        )

    def _receive_loop(self, session: _ConnectionSession) -> None:
        try:
            while not session.stop_event.is_set():
                if self._heartbeat_expired(session):
                    session.failure_reason = "HEARTBEAT_TIMEOUT"
                    return
                try:
                    message = session.master.recv_match(blocking=True, timeout=0.2)
                except Exception as exc:
                    if not session.stop_event.is_set():
                        session.failure_reason = f"{type(exc).__name__}: {exc}"
                        LOGGER.exception(
                            "MAVLink receive loop for generation %s stopped after transport error",
                            session.generation,
                        )
                    return
                if message is None or message.get_type() == "BAD_DATA":
                    continue
                self._process_message(session, message)
        finally:
            session.stop_event.set()
            session.tracker.cancel_all()
            self._close_connection(session.connection)

    def _process_message(self, session: _ConnectionSession, message: Any) -> None:
        try:
            source_system = int(message.get_srcSystem())
            source_component = int(message.get_srcComponent())
        except (AttributeError, TypeError, ValueError):
            return
        message_type = str(message.get_type())
        primary_source = (
            source_system == session.identity.target_system
            and source_component == session.identity.target_component
        )
        if message_type == "HEARTBEAT":
            if primary_source:
                session.last_heartbeat_monotonic = self._monotonic()
                session.telemetry.update(message)
            return
        if message_type == "COMMAND_ACK":
            if primary_source:
                session.tracker.resolve(message)
            return
        telemetry_source = (
            source_system == session.identity.target_system
            and (
                source_component == session.identity.target_component
                or source_component in self.config.telemetry_component_whitelist
            )
        )
        if telemetry_source:
            session.telemetry.update(message)

    def _active_session(self) -> _ConnectionSession | None:
        with self._lifecycle_lock:
            session = self._session
            if session is None or not self._session_is_connected(session):
                return None
            return session

    def _session_is_connected(self, session: _ConnectionSession) -> bool:
        thread = session.receiver_thread
        return bool(
            not session.stop_event.is_set()
            and thread is not None
            and thread.is_alive()
            and not self._heartbeat_expired(session)
        )

    def _heartbeat_expired(self, session: _ConnectionSession) -> bool:
        age_ms = (self._monotonic() - session.last_heartbeat_monotonic) * 1000
        return age_ms > self.config.heartbeat_timeout_ms

    def _stop_session(self, session: _ConnectionSession) -> bool:
        session.stop_event.set()
        session.tracker.cancel_all()
        self._close_connection(session.connection)
        thread = session.receiver_thread
        if thread is not None and thread is not threading.current_thread():
            thread.join(timeout=2)
        stopped = not thread or not thread.is_alive()
        if stopped and self._session is session:
            self._session = None
        return stopped

    @staticmethod
    def _close_connection(connection: MavlinkConnection) -> None:
        try:
            connection.close()
        except Exception:
            LOGGER.exception("MAVLink transport close failed")

    def _new_telemetry_accumulator(self) -> TelemetryAccumulator:
        return TelemetryAccumulator(
            self.config.telemetry_timeout_ms,
            is_simulated=self.config.run_mode == "simulation",
        )

    @staticmethod
    def _monotonic() -> float:
        return time.monotonic()

    @staticmethod
    def _rename_result(result: OperationResult, action: str) -> OperationResult:
        return OperationResult(
            request_id=result.request_id,
            action=action,
            status=result.status,
            error_code=result.error_code,
            message=result.message,
            sent_at=result.sent_at,
            acknowledged_at=result.acknowledged_at,
            completed_at=result.completed_at,
            raw_command=result.raw_command,
            raw_result=result.raw_result,
        )

    @staticmethod
    def _result(
        action: str,
        status: OperationStatus,
        message: str,
        error_code: str | None = None,
        *,
        request_id: str | None = None,
        raw_command: dict[str, object] | None = None,
        raw_result: dict[str, object] | None = None,
    ) -> OperationResult:
        now = utc_now()
        return OperationResult(
            request_id=request_id or str(uuid.uuid4()),
            action=action,
            status=status,
            error_code=error_code,
            message=message,
            sent_at=now,
            acknowledged_at=now if status is OperationStatus.SUCCESS else None,
            completed_at=now if status is not OperationStatus.IN_PROGRESS else None,
            raw_command=dict(raw_command) if raw_command else None,
            raw_result=dict(raw_result) if raw_result else None,
        )
