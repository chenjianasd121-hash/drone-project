from __future__ import annotations

import json
import subprocess
import sys
from dataclasses import asdict, replace
from pathlib import Path

from cloudwing_agent.simulator.agent_scenarios import simulation_config


def test_original_readonly_diagnostic_cli_still_works(tmp_path: Path) -> None:
    config = replace(simulation_config(tmp_path / "unused.sqlite3"), allow_actuation=False)
    path = tmp_path / "config.json"
    path.write_text(json.dumps(asdict(config)), encoding="utf-8")
    result = subprocess.run(
        [
            sys.executable,
            "-m",
            "cloudwing_agent.main",
            "--config",
            str(path),
            "--controller",
            "simulated",
            "--once",
        ],
        capture_output=True,
        text=True,
        check=False,
        timeout=10,
    )
    assert result.returncode == 0, result.stderr
    assert '"is_simulated": true' in result.stdout
    assert not config.event_store_file().exists()


def test_new_local_cli_runs_explicit_simulation_and_persists_history(tmp_path: Path) -> None:
    config = replace(simulation_config(tmp_path / "cli.sqlite3"), allow_actuation=False)
    path = tmp_path / "config.json"
    path.write_text(json.dumps(asdict(config)), encoding="utf-8")
    command = [
        sys.executable,
        "-m",
        "cloudwing_agent.core",
        "--config",
        str(path),
        "--allow-simulated-actuation",
    ]
    result = subprocess.run(command, capture_output=True, text=True, check=False, timeout=10)
    assert result.returncode == 0, result.stderr
    output = json.loads(result.stdout)
    assert output["scope"] == "AGENT_ONLY" and output["is_simulated"] is True
    assert output["missions"][0]["mission"]["status"] == "COMPLETED"
    assert config.event_store_file().exists()
    repeated = subprocess.run(command, capture_output=True, text=True, check=False, timeout=10)
    assert repeated.returncode == 1
    assert json.loads(repeated.stdout)["ack"]["error_code"] == "MISSION_ALREADY_EXISTS"
