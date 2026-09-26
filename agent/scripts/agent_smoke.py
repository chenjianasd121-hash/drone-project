#!/usr/bin/env python3
"""Run actual local Agent scenarios; this is not a full-system or hardware smoke test."""

from __future__ import annotations

import json
import sys
import tempfile
from pathlib import Path

from module_check import WORKSPACE_ROOT, configure_local_storage, project_python, run


def main() -> int:
    configure_local_storage()
    if Path(sys.executable).resolve() != project_python().resolve():
        run("scripts/agent_smoke.py")
        return 0
    from cloudwing_agent.simulator.agent_scenarios import SCENARIOS, run_scenarios

    contract = json.loads(
        (WORKSPACE_ROOT / "quality" / "smoke-scenarios.json").read_text(encoding="utf-8")
    )
    assert set(contract["agent_scenarios"]) == set(SCENARIOS)
    root = WORKSPACE_ROOT / "tmp" / "agent-smoke"
    root.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="run-", dir=root) as temporary:
        results = run_scenarios(Path(temporary))
    print(f"[GREEN] {len(results)} executable Agent-only scenarios passed (SIMULATION)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
