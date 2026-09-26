from __future__ import annotations

import json
import subprocess
import sys
from dataclasses import asdict, replace
from pathlib import Path

import pytest

from cloudwing_agent.contract_model import parse_utc
from cloudwing_agent.generated.domain_models import MessageEnvelope, MissionCommand, MissionSummary
from cloudwing_agent.simulator.agent_scenarios import simulation_config


@pytest.mark.parametrize("command_type", ["MISSION_START", "MISSION_ABORT", "STATE_QUERY"])
def test_json_tool_works_offline_generates_new_ids_and_utc(tmp_path, command_type):
    config = replace(
        simulation_config(tmp_path / "unused.sqlite3"),
        communication_type="mqtt",
        mqtt_host="127.0.0.1",
        mqtt_port=1,
        mqtt_client_id="json-only-client",
        mqtt_tls=False,
        mqtt_local_development=True,
    )
    config_path = tmp_path / "config.json"
    config_path.write_text(json.dumps(asdict(config)), encoding="utf-8-sig")
    tool = Path(__file__).resolve().parents[1] / "scripts/generate_mqtt_command.py"
    messages = []
    for index in range(2):
        output = tmp_path / f"command-{index}.json"
        args = [
            sys.executable,
            str(tool),
            "--config",
            str(config_path),
            "--type",
            command_type,
            "--output",
            str(output),
        ]
        if command_type == "MISSION_ABORT":
            args.extend(["--mission-id", "existing-mission", "--expected-version", "7"])
        result = subprocess.run(args, capture_output=True, text=True, timeout=5)
        assert result.returncode == 0, result.stderr
        assert "not published" in result.stdout
        envelope = MessageEnvelope.from_dict(json.loads(output.read_text(encoding="utf-8")))
        command = MissionCommand.from_dict(envelope.payload)
        assert parse_utc(command.expires_at) > parse_utc(command.issued_at)
        if command_type == "MISSION_START":
            mission = MissionSummary.from_dict(command.mission)
            assert mission.status.value == "ASSIGNED"
            assert mission.version == command.expected_mission_version
        messages.append(envelope)
    assert messages[0].message_id != messages[1].message_id
    assert messages[0].payload["command_id"] != messages[1].payload["command_id"]
    assert not config.event_store_file().exists()


def test_json_tool_does_not_offer_drop(tmp_path):
    tool = Path(__file__).resolve().parents[1] / "scripts/generate_mqtt_command.py"
    result = subprocess.run(
        [
            sys.executable,
            str(tool),
            "--config",
            "unused",
            "--type",
            "DROP",
            "--output",
            str(tmp_path / "unused.json"),
        ],
        capture_output=True,
        text=True,
        timeout=5,
    )
    assert result.returncode != 0
    assert not (tmp_path / "unused.json").exists()
