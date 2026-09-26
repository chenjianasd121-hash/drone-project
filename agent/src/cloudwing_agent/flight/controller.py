"""Stable FlightController interface used by Agent business modules."""

from __future__ import annotations

from abc import ABC, abstractmethod

from cloudwing_agent.telemetry import TelemetrySnapshot

from .models import Capability, OperationResult


class FlightController(ABC):
    @abstractmethod
    def connect(self) -> OperationResult:
        raise NotImplementedError

    @abstractmethod
    def disconnect(self) -> OperationResult:
        raise NotImplementedError

    @abstractmethod
    def is_connected(self) -> bool:
        raise NotImplementedError

    @abstractmethod
    def get_capabilities(self) -> dict[str, Capability]:
        raise NotImplementedError

    @abstractmethod
    def get_telemetry(self) -> TelemetrySnapshot:
        raise NotImplementedError

    @abstractmethod
    def arm(self) -> OperationResult:
        raise NotImplementedError

    @abstractmethod
    def disarm(self) -> OperationResult:
        raise NotImplementedError

    @abstractmethod
    def takeoff(self, altitude_m: float) -> OperationResult:
        raise NotImplementedError

    @abstractmethod
    def goto_position(
        self, latitude_deg: float, longitude_deg: float, relative_altitude_m: float
    ) -> OperationResult:
        raise NotImplementedError

    @abstractmethod
    def move_relative(
        self, offset_x_m: float, offset_y_m: float, offset_z_m: float
    ) -> OperationResult:
        raise NotImplementedError

    @abstractmethod
    def hover(self) -> OperationResult:
        raise NotImplementedError

    @abstractmethod
    def return_home(self) -> OperationResult:
        raise NotImplementedError

    @abstractmethod
    def land(self) -> OperationResult:
        raise NotImplementedError

    @abstractmethod
    def release_payload(
        self, mission_id: str | None = None, idempotency_key: str | None = None
    ) -> OperationResult:
        raise NotImplementedError

    @abstractmethod
    def abort_current_action(self) -> OperationResult:
        raise NotImplementedError

