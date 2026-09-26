"""Single-worker simulation orchestration; transitions and facts are owned by the store."""

from __future__ import annotations

import logging
import threading
from collections.abc import Callable
from typing import Any

from cloudwing_agent.config import AgentConfig
from cloudwing_agent.contract_model import ContractValidationError, parse_utc
from cloudwing_agent.delivery import DeliveryService
from cloudwing_agent.flight.controller import FlightController
from cloudwing_agent.flight.models import OperationResult, OperationStatus, utc_now
from cloudwing_agent.flight.simulated import SimulatedFlightController
from cloudwing_agent.generated.domain_models import (
    CommandAck,
    CommandStatus,
    MessageEnvelope,
    MissionCommand,
    MissionStatus,
    MissionSummary,
)
from cloudwing_agent.simulator.vision import observe_target
from cloudwing_agent.storage import LocalEventStore
from cloudwing_agent.telemetry import TelemetrySnapshot

from .state_machine import AgentError

LOGGER = logging.getLogger(__name__)


class _Cancelled(Exception):
    pass


class _ActionNotCompleted(AgentError):
    def __init__(self, result: OperationResult) -> None:
        super().__init__(result.error_code or "ACTION_NOT_COMPLETED", result.message)
        self.result = result


class MissionManager:
    def __init__(
        self,
        config: AgentConfig,
        store: LocalEventStore,
        flight: FlightController,
        delivery: DeliveryService,
        notify: Callable[[], None],
    ) -> None:
        config.validate_core()
        self.config = config
        self.store = store
        self.flight = flight
        self.delivery = delivery
        self.notify = notify
        self._lock = threading.RLock()
        self._telemetry_lock = threading.RLock()
        self._cancel = threading.Event()
        self._worker: threading.Thread | None = None
        self._stopping = False
        self._abort_command_id: str | None = None
        self._worker_error: BaseException | None = None
        self._telemetry_context: MessageEnvelope | None = None

    @property
    def worker_is_alive(self) -> bool:
        return bool(self._worker and self._worker.is_alive())

    def wait_idle(self, timeout_s: float = 10) -> None:
        worker = self._worker
        if worker and worker is not threading.current_thread():
            worker.join(timeout_s)
            if worker.is_alive():
                raise TimeoutError("Mission worker has not stopped")
        if self._worker_error is not None:
            raise AgentError("AGENT_WORKER_FAILED", str(self._worker_error)) from self._worker_error

    def stop(self) -> None:
        with self._lock:
            self._stopping = True
            self._cancel.set()
        self.wait_idle()

    def handle(self, envelope: MessageEnvelope) -> CommandAck:
        command = MissionCommand.from_dict(envelope.payload)
        with self._lock:
            if self._stopping:
                raise AgentError("AGENT_STOPPING", "Agent is stopping")
            fresh, saved = self.store.register_command(envelope, command)
            if not fresh:
                return saved
            try:
                self._validate(envelope, command)
                if command.command_type == "MISSION_START":
                    if self._worker_error is not None:
                        raise AgentError("RECONCILIATION_REQUIRED", "previous worker failed")
                    if self.worker_is_alive:
                        raise AgentError("ACTIVE_MISSION_EXISTS", "mission worker is busy")
                    if self.store.active_mission_id():
                        raise AgentError("ACTIVE_MISSION_EXISTS", "a mission still owns the device")
                    assert command.mission is not None
                    assert command.simulation_origin is not None
                    assert isinstance(self.flight, SimulatedFlightController)
                    snapshot = MissionSummary.from_dict(command.mission)
                    with self._telemetry_lock:
                        origin = command.simulation_origin
                        result = self.flight.set_simulation_origin(
                            origin["latitude_deg"], origin["longitude_deg"]
                        )
                        if result.status != OperationStatus.SUCCESS:
                            raise AgentError(
                                result.error_code or "SIMULATION_ORIGIN_FAILED", result.message
                            )
                        self.store.add_mission(snapshot, envelope)
                        self._telemetry_context = envelope
                elif command.command_type == "MISSION_ABORT":
                    if not self.worker_is_alive:
                        raise AgentError("NO_EXECUTING_MISSION", "no running action to abort")
                    if self._abort_command_id is not None:
                        raise AgentError("ABORT_ALREADY_REQUESTED", "abort is pending")
                self.store.set_command_result(
                    command.command_id, CommandStatus.ACKNOWLEDGED, "command accepted"
                )
                if command.command_type == "STATE_QUERY":
                    self.store.set_command_result(
                        command.command_id, CommandStatus.EXECUTING, "reading durable state"
                    )
                    self.notify()
                    return self.store.set_command_result(
                        command.command_id,
                        CommandStatus.SUCCEEDED,
                        "state query completed",
                        result={"missions": self.status_snapshots()},
                    )
                if command.command_type == "MISSION_ABORT":
                    self._abort_command_id = command.command_id
                    self._cancel.set()
                else:
                    self._cancel.clear()
                    self._abort_command_id = None
                    self._worker_error = None
                    self._worker = threading.Thread(
                        target=self._worker_main,
                        args=(envelope, command),
                        name="cloudwing-mission-worker",
                        daemon=False,
                    )
                    try:
                        self._worker.start()
                    except Exception:
                        self._worker = None
                        assert envelope.mission_id is not None
                        self.store.require_reconciliation(
                            envelope.mission_id, "WORKER_START_FAILED"
                        )
                        return self.store.set_command_result(
                            command.command_id,
                            CommandStatus.FAILED,
                            "mission worker could not start",
                            "WORKER_START_FAILED",
                        )
                return self.store.command_result(command.command_id)
            except (AgentError, ContractValidationError) as exc:
                return self.store.set_command_result(
                    command.command_id,
                    CommandStatus.REJECTED,
                    str(exc),
                    exc.error_code,
                )

    def _validate(self, envelope: MessageEnvelope, command: MissionCommand) -> None:
        if envelope.schema_version != "1.0.0" or envelope.message_type != "MissionCommand":
            raise AgentError("INVALID_MESSAGE", "unsupported envelope version or message type")
        if envelope.producer != "SERVER":
            raise AgentError("INVALID_PRODUCER", "only SERVER commands are accepted")
        if envelope.agent_id != self.config.agent_id or envelope.drone_id != self.config.drone_id:
            raise AgentError("COMMAND_BINDING_MISMATCH", "Agent or drone binding differs")
        if not command.command_id.strip() or not envelope.message_id.strip():
            raise AgentError("INVALID_MESSAGE", "message and command IDs must not be empty")
        now = parse_utc(utc_now())
        if parse_utc(command.expires_at) <= now:
            raise AgentError("COMMAND_EXPIRED", "command has expired")
        if parse_utc(command.issued_at) > now:
            raise AgentError("COMMAND_NOT_YET_VALID", "command issue time is in the future")
        if command.config_version != self.config.config_version:
            raise AgentError("CONFIG_VERSION_CONFLICT", "command config version differs")
        if command.command_type == "MISSION_START":
            if not isinstance(self.flight, SimulatedFlightController):
                raise AgentError(
                    "SIMULATION_REQUIRED", "mission worker requires the simulated controller"
                )
            if command.simulation_origin is None:
                raise AgentError(
                    "SIMULATION_ORIGIN_REQUIRED", "dispatch station coordinates are required"
                )
            if command.mission is None:
                raise AgentError("MISSION_REQUIRED", "MISSION_START requires a snapshot")
            snapshot = MissionSummary.from_dict(command.mission)
            if (
                snapshot.agent_id != envelope.agent_id
                or snapshot.drone_id != envelope.drone_id
                or snapshot.mission_id != envelope.mission_id
            ):
                raise AgentError("MISSION_BINDING_MISMATCH", "snapshot differs from envelope")
            if snapshot.config_version != command.config_version:
                raise AgentError("CONFIG_VERSION_CONFLICT", "snapshot config version differs")
            if snapshot.version != command.expected_mission_version:
                raise AgentError("MISSION_VERSION_CONFLICT", "snapshot version differs")
        elif envelope.mission_id:
            snapshot = self.store.mission(envelope.mission_id)
            if snapshot.version != command.expected_mission_version:
                raise AgentError("MISSION_VERSION_CONFLICT", "current mission version differs")
            if command.command_type == "MISSION_ABORT":
                if self.store.active_mission_id() != snapshot.mission_id:
                    raise AgentError("MISSION_BINDING_MISMATCH", "abort is not for active mission")
                if snapshot.status in self.store.machine.terminal:
                    raise AgentError("NO_EXECUTING_MISSION", "mission is already terminal")
        elif command.command_type == "MISSION_ABORT":
            raise AgentError("MISSION_REQUIRED", "MISSION_ABORT requires mission_id")

    def status_snapshots(self) -> list[dict[str, Any]]:
        return [
            {
                "mission": m.to_dict(),
                "is_simulated": True,
                "reconciliation_required": self.store.reconciliation_required(m.mission_id),
            }
            for m in self.store.missions()
        ]

    def telemetry(self) -> tuple[TelemetrySnapshot, MessageEnvelope | None]:
        # Share the origin initialization lock so no previous position gets the new task ID.
        with self._telemetry_lock:
            return self.flight.get_telemetry(), self._telemetry_context

    def _check_cancel(self) -> None:
        if self._cancel.is_set():
            raise _Cancelled()

    def _move(self, mission_id: str, target: MissionStatus) -> None:
        with self._lock:
            self._check_cancel()
            self.store.transition(mission_id, target)
        self.notify()

    def _invoke(self, mission_id: str, action: Callable[[], OperationResult]) -> OperationResult:
        with self._lock:
            self._check_cancel()
            if not self.config.allow_actuation:
                raise AgentError("ACTUATION_DISABLED", "configuration disables simulated actuation")
        result = action()
        if result.status != OperationStatus.SUCCESS:
            self.store.require_reconciliation(
                mission_id, result.error_code or "ACTION_NOT_COMPLETED"
            )
            raise _ActionNotCompleted(result)
        self._check_cancel()
        return result

    def _worker_main(self, envelope: MessageEnvelope, command: MissionCommand) -> None:
        try:
            self._run(envelope, command)
        except BaseException as exc:
            self._worker_error = exc
            LOGGER.exception("Agent worker failed; no action replay is permitted")

    def _run(self, envelope: MessageEnvelope, command: MissionCommand) -> None:
        assert envelope.mission_id is not None
        mission_id = envelope.mission_id
        try:
            self.store.set_command_result(
                command.command_id, CommandStatus.EXECUTING, "simulation mission executing"
            )
            snapshot = self.store.mission(mission_id)
            altitude = self.config.simulation_takeoff_altitude_m
            assert altitude is not None
            self._move(mission_id, MissionStatus.PREPARING)
            self._invoke(mission_id, self.flight.arm)
            self._move(mission_id, MissionStatus.TAKEOFF)
            self._invoke(mission_id, lambda: self.flight.takeoff(altitude))
            self._move(mission_id, MissionStatus.EN_ROUTE)
            self._invoke(
                mission_id,
                lambda: self.flight.goto_position(
                    snapshot.target_latitude_deg,
                    snapshot.target_longitude_deg,
                    altitude,
                ),
            )
            self._move(mission_id, MissionStatus.TARGET_APPROACH)
            self._move(mission_id, MissionStatus.VISION_SEARCH)
            observation = observe_target(snapshot)
            self._move(mission_id, MissionStatus.VISION_ALIGN)
            self._invoke(mission_id, self.flight.hover)
            self._move(mission_id, MissionStatus.HOVER)
            result = self._invoke(
                mission_id,
                lambda: self.delivery.release(
                    mission_id,
                    observation.payload,
                    is_simulated=observation.is_simulated,
                ),
            )
            self._move(mission_id, MissionStatus.RETURN_HOME)
            self._invoke(mission_id, self.flight.return_home)
            self._invoke(mission_id, self.flight.land)
            self._invoke(mission_id, self.flight.disarm)
            self._move(mission_id, MissionStatus.COMPLETED)
            self.store.set_command_result(
                command.command_id,
                CommandStatus.SUCCEEDED,
                "simulation mission completed",
                result=result.to_dict(),
            )
        except _Cancelled:
            self._finish_abort(mission_id, command.command_id)
        except Exception as exc:
            LOGGER.exception("Simulation mission stopped")
            code = exc.error_code if isinstance(exc, AgentError) else "AGENT_EXECUTION_FAILED"
            self.store.require_reconciliation(mission_id, code)
            snapshot = self.store.mission(mission_id)
            if snapshot.status not in self.store.machine.terminal:
                self.store.transition(mission_id, MissionStatus.FAILED, reason=code)
            failed_result = exc.result if isinstance(exc, _ActionNotCompleted) else None
            status = (
                CommandStatus.TIMED_OUT
                if failed_result and failed_result.status == OperationStatus.TIMED_OUT
                else CommandStatus.FAILED
            )
            self.store.set_command_result(
                command.command_id,
                status,
                str(exc),
                code,
                failed_result.to_dict() if failed_result else None,
            )
            if self._abort_command_id:
                self._complete_abort_command(None, code)
        finally:
            self.notify()

    def _finish_abort(self, mission_id: str, start_command_id: str) -> None:
        try:
            result = self.flight.abort_current_action() if self.config.allow_actuation else None
        except Exception:
            result = None
        snapshot = self.store.mission(mission_id)
        self.store.require_reconciliation(mission_id, "MISSION_ABORTED_OR_STOPPED")
        if snapshot.status not in self.store.machine.terminal:
            target = (
                MissionStatus.ABORTED
                if (snapshot.status, MissionStatus.ABORTED) in self.store.machine.transitions
                else MissionStatus.FAILED
            )
            self.store.transition(mission_id, target, reason="MISSION_ABORTED_OR_STOPPED")
        self.store.set_command_result(
            start_command_id,
            CommandStatus.FAILED,
            "mission cancelled; no more business actions",
            "MISSION_ABORTED_OR_STOPPED",
        )
        self._complete_abort_command(result, "ABORT_NOT_COMPLETED")

    def _complete_abort_command(self, result: OperationResult | None, error_code: str) -> None:
        if self._abort_command_id:
            self.store.set_command_result(
                self._abort_command_id,
                CommandStatus.EXECUTING,
                "stopping current simulation action",
            )
            success = result is not None and result.status == OperationStatus.SUCCESS
            self.store.set_command_result(
                self._abort_command_id,
                CommandStatus.SUCCEEDED if success else CommandStatus.FAILED,
                "abort completed" if success else "abort result unknown",
                None if success else error_code,
                result.to_dict() if result else None,
            )
