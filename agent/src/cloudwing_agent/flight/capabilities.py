"""Load and enforce the DUP Mini capability matrix."""

from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from .models import Capability

ALLOWED_STATUSES = {
    "CONFIRMED",
    "CANDIDATE",
    "SIMULATOR_VERIFIED",
    "HARDWARE_VERIFIED",
    "NOT_SUPPORTED",
    "UNKNOWN",
}


class CapabilityContractError(ValueError):
    """Raised when the capability contract contains an unknown state."""


@dataclass(frozen=True, slots=True)
class CapabilityDecision:
    allowed: bool
    error_code: str | None
    message: str


class CapabilityMatrix:
    def __init__(self, capabilities: dict[str, Capability]) -> None:
        self._capabilities = capabilities

    @classmethod
    def load(cls, path: str | Path) -> CapabilityMatrix:
        with Path(path).open("r", encoding="utf-8") as handle:
            contract = json.load(handle)
        if not isinstance(contract, dict):
            raise CapabilityContractError("capability contract root must be an object")
        declared = contract.get("allowed_statuses")
        if not isinstance(declared, list) or set(declared) != ALLOWED_STATUSES:
            raise CapabilityContractError("allowed_statuses differs from the Agent contract")
        raw_capabilities = contract.get("capabilities")
        if not isinstance(raw_capabilities, dict):
            raise CapabilityContractError("capabilities must be an object")
        capabilities: dict[str, Capability] = {}
        for name, value in raw_capabilities.items():
            if not isinstance(value, dict):
                raise CapabilityContractError(f"capability {name} must be an object")
            status = value.get("status")
            if status not in ALLOWED_STATUSES:
                raise CapabilityContractError(f"invalid capability status for {name}: {status}")
            capabilities[name] = Capability(name=name, status=status, details=dict(value))
        return cls(capabilities)

    def get(self, name: str) -> Capability:
        return self._capabilities.get(
            name,
            Capability(name=name, status="UNKNOWN", details={"status": "UNKNOWN"}),
        )

    def all(self) -> dict[str, Capability]:
        return dict(self._capabilities)

    def decide(self, name: str, run_mode: str) -> CapabilityDecision:
        capability = self.get(name)
        if capability.status in {"UNKNOWN", "NOT_SUPPORTED"}:
            return CapabilityDecision(
                allowed=False,
                error_code="CAPABILITY_NOT_SUPPORTED",
                message=f"{name} capability is {capability.status}",
            )
        if run_mode == "hardware" and capability.status != "HARDWARE_VERIFIED":
            return CapabilityDecision(
                allowed=False,
                error_code="CAPABILITY_NOT_HARDWARE_VERIFIED",
                message=(
                    f"{name} is {capability.status}; real hardware actuation requires "
                    "HARDWARE_VERIFIED"
                ),
            )
        return CapabilityDecision(allowed=True, error_code=None, message="capability permitted")

    @staticmethod
    def validate_status(status: Any) -> str:
        if status not in ALLOWED_STATUSES:
            raise CapabilityContractError(f"invalid capability status: {status}")
        return str(status)
