from __future__ import annotations

import json
import subprocess
import sys
from dataclasses import fields
from pathlib import Path

import pytest

from cloudwing_agent.contract_model import ContractValidationError
from cloudwing_agent.generated import domain_models
from cloudwing_agent.generated.domain_models import MessageEnvelope, MissionSummary
from cloudwing_agent.simulator.agent_scenarios import mission_command, simulation_config


def test_generated_message_fields_exactly_match_source_contracts() -> None:
    root = Path(__file__).resolve().parents[2]
    domain = json.loads((root / "contracts/schemas/domain.json").read_text(encoding="utf-8"))
    mqtt = json.loads((root / "contracts/messages/mqtt.json").read_text(encoding="utf-8"))
    schemas = {"MessageEnvelope": mqtt["envelope"], **mqtt["payloads"]}
    schemas.update(
        {
            name: domain["$defs"][name]
            for name in ("MissionSummary", "MissionEvent", "VisionStatusPayload")
        }
    )
    for name, schema in schemas.items():
        assert {field.name for field in fields(getattr(domain_models, name))} == set(
            schema["properties"]
        )


@pytest.mark.parametrize(
    "change",
    [
        {"version": True},
        {"version": -1},
        {"target_latitude_deg": float("nan")},
        {"target_latitude_deg": 91},
        {"status": "MADE_UP"},
        {"created_at": "2026-01-01T00:00:00"},
        {"created_at": "2026-01-01T00:00:00+08:00"},
        {"unexpected_field": True},
    ],
)
def test_invalid_nested_mission_contract_values_are_rejected(tmp_path: Path, change) -> None:
    envelope = mission_command(simulation_config(tmp_path / "unused.sqlite3"))
    with pytest.raises(ContractValidationError):
        MissionSummary.from_dict({**envelope.payload["mission"], **change})


def test_invalid_envelope_missing_required_field(tmp_path: Path) -> None:
    raw = mission_command(simulation_config(tmp_path / "unused.sqlite3")).to_dict()
    raw.pop("trace_id")
    with pytest.raises(ContractValidationError):
        MessageEnvelope.from_dict(raw)


def test_generator_detects_modified_message_model(tmp_path: Path) -> None:
    generator = Path(__file__).resolve().parents[1] / "scripts/generate_contracts.py"
    output = tmp_path / "generated.py"
    subprocess.run([sys.executable, str(generator), "--output", str(output)], check=True)
    original = output.read_text(encoding="utf-8")
    assert "class MissionCommand" in original and "STATE_MACHINES" in original
    output.write_text(
        original.replace("class MissionCommand", "class ChangedCommand"), encoding="utf-8"
    )
    result = subprocess.run(
        [sys.executable, str(generator), "--output", str(output), "--check"], check=False
    )
    assert result.returncode != 0
