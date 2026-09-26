"""Crash a child simulation process between actuator return and result persistence."""

from __future__ import annotations

import json
import os
import sys
from pathlib import Path

from cloudwing_agent.communication import LocalCommunicationClient
from cloudwing_agent.core import AgentCore
from cloudwing_agent.flight import OperationResult, SimulatedFlightController
from cloudwing_agent.simulator.agent_scenarios import mission_command, simulation_config


class CrashFlight(SimulatedFlightController):
    def release_payload(
        self,
        mission_id: str | None = None,
        idempotency_key: str | None = None,
    ) -> OperationResult:
        super().release_payload(mission_id, idempotency_key)
        Path(sys.argv[1]).with_suffix(".release-count").write_text(
            str(self.payload_release_count), encoding="ascii"
        )
        os._exit(73)


def main() -> None:
    database = Path(sys.argv[1])
    config = simulation_config(database)
    envelope = mission_command(config)
    database.with_suffix(".command.json").write_text(
        json.dumps(envelope.to_dict()), encoding="utf-8"
    )
    communication = LocalCommunicationClient()
    core = AgentCore(config, communication, CrashFlight(allow_actuation=True))
    core.start()
    communication.inject(envelope)
    core.wait_idle()
    raise AssertionError("child process did not crash")


if __name__ == "__main__":
    main()
