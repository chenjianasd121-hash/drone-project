from pathlib import Path

import pytest

from cloudwing_agent.simulator.agent_scenarios import SCENARIOS


@pytest.mark.parametrize("scenario", list(SCENARIOS))
def test_executable_agent_scenario(tmp_path: Path, scenario: str) -> None:
    SCENARIOS[scenario](tmp_path / "scenario.sqlite3")
