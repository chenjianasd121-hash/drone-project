from __future__ import annotations

import json
from pathlib import Path

import pytest

from cloudwing_agent.flight.capabilities import CapabilityContractError, CapabilityMatrix

REPOSITORY_ROOT = Path(__file__).resolve().parents[2]
CONTRACT = REPOSITORY_ROOT / "contracts" / "mavlink" / "capabilities.json"


def test_capability_matrix_loads_repository_contract() -> None:
    matrix = CapabilityMatrix.load(CONTRACT)
    assert matrix.get("connect").status == "CONFIRMED"
    assert matrix.get("move_relative").status == "UNKNOWN"
    assert matrix.get("missing").status == "UNKNOWN"


def test_invalid_capability_status_is_rejected(tmp_path: Path) -> None:
    data = json.loads(CONTRACT.read_text(encoding="utf-8"))
    data["capabilities"]["connect"]["status"] = "TRUST_ME"
    invalid = tmp_path / "invalid-capabilities.json"
    invalid.write_text(json.dumps(data), encoding="utf-8")
    with pytest.raises(CapabilityContractError, match="invalid capability status"):
        CapabilityMatrix.load(invalid)


def test_unknown_capability_is_denied() -> None:
    decision = CapabilityMatrix.load(CONTRACT).decide("move_relative", "simulation")
    assert not decision.allowed
    assert decision.error_code == "CAPABILITY_NOT_SUPPORTED"


def test_candidate_capability_cannot_enter_hardware_closed_loop() -> None:
    decision = CapabilityMatrix.load(CONTRACT).decide("takeoff", "hardware")
    assert not decision.allowed
    assert decision.error_code == "CAPABILITY_NOT_HARDWARE_VERIFIED"
