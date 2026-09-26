"""Run one explicit local simulation command while retaining the original diagnostic CLI."""

from __future__ import annotations

import argparse
import json
from dataclasses import replace
from pathlib import Path

from cloudwing_agent.communication import LocalCommunicationClient
from cloudwing_agent.config import AgentConfig
from cloudwing_agent.generated.domain_models import CommandStatus
from cloudwing_agent.simulator.agent_scenarios import mission_command

from .agent import AgentCore


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--config", required=True, type=Path)
    parser.add_argument("--command", type=Path, help="existing MissionCommand envelope JSON")
    parser.add_argument("--allow-simulated-actuation", action="store_true")
    args = parser.parse_args()
    config = AgentConfig.from_json(args.config)
    if args.allow_simulated_actuation:
        config = replace(config, allow_actuation=True)
    config.validate_core()
    communication = LocalCommunicationClient()
    core = AgentCore(config, communication)
    core.start()
    try:
        from cloudwing_agent.generated.domain_models import MessageEnvelope

        envelope = (
            MessageEnvelope.from_dict(json.loads(args.command.read_text(encoding="utf-8")))
            if args.command
            else mission_command(config)
        )
        ack = communication.inject(envelope)
        core.wait_idle()
        result = core.store.command_result(ack.command_id)
        print(
            json.dumps(
                {
                    "scope": "AGENT_ONLY",
                    "is_simulated": True,
                    "ack": result.to_dict(),
                    "missions": core.manager.status_snapshots(),
                },
                indent=2,
            )
        )
        return 0 if result.status == CommandStatus.SUCCEEDED else 1
    finally:
        core.stop()


if __name__ == "__main__":
    raise SystemExit(main())
