#!/usr/bin/env python3
"""Portable entry point for checks registered in module-check.json."""

from __future__ import annotations

import argparse
import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WORKSPACE_ROOT = ROOT.parent
LOCAL_TMP = WORKSPACE_ROOT / "tmp" / "agent-checks"
LOCAL_CACHE = WORKSPACE_ROOT / ".cache"


def configure_local_storage() -> None:
    LOCAL_TMP.mkdir(parents=True, exist_ok=True)
    (LOCAL_CACHE / "pip").mkdir(parents=True, exist_ok=True)
    (LOCAL_CACHE / "pycache").mkdir(parents=True, exist_ok=True)
    os.environ["TEMP"] = os.fspath(LOCAL_TMP)
    os.environ["TMP"] = os.fspath(LOCAL_TMP)
    os.environ["TMPDIR"] = os.fspath(LOCAL_TMP)
    os.environ["PIP_CACHE_DIR"] = os.fspath(LOCAL_CACHE / "pip")
    os.environ["PYTHONPYCACHEPREFIX"] = os.fspath(LOCAL_CACHE / "pycache")
    os.environ["RUFF_CACHE_DIR"] = os.fspath(LOCAL_CACHE / "ruff")
    mypy_cache = LOCAL_TMP / "mypy-cache"
    mypy_cache.mkdir(parents=True, exist_ok=True)
    ignore_file = mypy_cache / ".gitignore"
    if not ignore_file.exists():
        ignore_file.write_text("*\n", encoding="ascii")
    os.environ["MYPY_CACHE_DIR"] = os.fspath(mypy_cache)


def project_python() -> Path:
    candidates = (
        ROOT / ".venv" / "Scripts" / "python.exe",
        ROOT / ".venv" / "bin" / "python",
    )
    for candidate in candidates:
        if candidate.is_file():
            return candidate
    return Path(sys.executable)


def run(*args: str) -> None:
    command = [os.fspath(project_python()), *args]
    result = subprocess.run(command, cwd=ROOT, check=False)
    if result.returncode != 0:
        raise SystemExit(result.returncode)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument(
        "check",
        choices=(
            "contract-generation",
            "lint",
            "type-check",
            "pytest",
            "build-import",
            "agent-smoke",
            "mqtt-integration",
        ),
    )
    return parser.parse_args()


def main() -> int:
    configure_local_storage()
    check = parse_args().check
    if check == "contract-generation":
        run("scripts/generate_contracts.py", "--check")
    elif check == "lint":
        run("-m", "ruff", "check", "--no-cache", "src", "tests", "scripts")
    elif check == "type-check":
        run(
            "-m",
            "mypy",
            "--no-incremental",
            "--no-fixed-format-cache",
            "--no-sqlite-cache",
            "src",
        )
    elif check == "pytest":
        run("-m", "pytest")
    elif check == "agent-smoke":
        run("scripts/agent_smoke.py")
    elif check == "mqtt-integration":
        os.environ["CLOUDWING_EMQX_TEST"] = "1"
        run("-m", "pytest", "tests/test_emqx_integration.py", "-v", "-s")
    else:
        run(
            "-B",
            "-c",
            "import cloudwing_agent; "
            "from cloudwing_agent.core import AgentCore; "
            "from cloudwing_agent.storage import LocalEventStore; "
            "from cloudwing_agent.communication.mqtt_client import MqttCommunicationClient; "
            "from cloudwing_agent.flight import MavlinkFlightController, "
            "SimulatedFlightController; "
            "print(cloudwing_agent.__version__, MavlinkFlightController.__name__, "
            "SimulatedFlightController.__name__)",
        )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
