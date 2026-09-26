from __future__ import annotations

import json
import re
import subprocess
import sys
from pathlib import Path

from cloudwing_agent.generated import CONTRACT_SHA256

AGENT_ROOT = Path(__file__).resolve().parents[1]
REPOSITORY_ROOT = AGENT_ROOT.parent


def test_contract_generation_is_repeatable(tmp_path: Path) -> None:
    first = tmp_path / "first.py"
    second = tmp_path / "second.py"
    generator = AGENT_ROOT / "scripts" / "generate_contracts.py"
    for output in (first, second):
        subprocess.run(
            [sys.executable, str(generator), "--output", str(output)],
            cwd=AGENT_ROOT,
            check=True,
        )
    assert first.read_bytes() == second.read_bytes()


def test_generated_file_matches_current_contract() -> None:
    result = subprocess.run(
        [sys.executable, "scripts/generate_contracts.py", "--check"],
        cwd=AGENT_ROOT,
        check=False,
    )
    assert result.returncode == 0
    assert len(CONTRACT_SHA256) == 64


def test_controlled_enums_are_not_redeclared_outside_generated() -> None:
    contract = json.loads(
        (REPOSITORY_ROOT / "contracts" / "schemas" / "domain.json").read_text(encoding="utf-8")
    )
    controlled = {
        name
        for name, schema in contract["$defs"].items()
        if isinstance(schema, dict) and isinstance(schema.get("enum"), list)
    }
    violations: list[str] = []
    for source in (AGENT_ROOT / "src").rglob("*.py"):
        if "generated" in source.parts:
            continue
        text = source.read_text(encoding="utf-8")
        if any(re.search(rf"\bclass\s+{re.escape(name)}\b", text) for name in controlled):
            violations.append(str(source.relative_to(AGENT_ROOT)))
    assert violations == []
