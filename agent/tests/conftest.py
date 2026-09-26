from __future__ import annotations

import socket
import sys
import time
from collections.abc import Iterator
from pathlib import Path

import pytest

AGENT_ROOT = Path(__file__).resolve().parents[1]
REPOSITORY_ROOT = AGENT_ROOT.parent
SRC_ROOT = AGENT_ROOT / "src"
if str(SRC_ROOT) not in sys.path:
    sys.path.insert(0, str(SRC_ROOT))

from cloudwing_agent.config import AgentConfig  # noqa: E402
from cloudwing_agent.flight import CapabilityMatrix, MavlinkFlightController  # noqa: E402
from cloudwing_agent.simulator import MavlinkUdpSimulator  # noqa: E402


def free_udp_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as sock:
        sock.bind(("127.0.0.1", 0))
        return int(sock.getsockname()[1])


def make_udp_config(
    port: int,
    *,
    allow_actuation: bool = True,
    heartbeat_timeout_ms: int = 800,
    command_ack_timeout_ms: int = 400,
    telemetry_timeout_ms: int = 400,
    telemetry_component_whitelist: tuple[int, ...] = (),
) -> AgentConfig:
    return AgentConfig(
        run_mode="simulation",
        connection_type="udp",
        udp_endpoint=f"udpin:127.0.0.1:{port}",
        allow_actuation=allow_actuation,
        heartbeat_timeout_ms=heartbeat_timeout_ms,
        command_ack_timeout_ms=command_ack_timeout_ms,
        telemetry_timeout_ms=telemetry_timeout_ms,
        telemetry_component_whitelist=telemetry_component_whitelist,
        capabilities_path=str(REPOSITORY_ROOT / "contracts" / "mavlink" / "capabilities.json"),
    )


@pytest.fixture
def udp_stack() -> Iterator[tuple[MavlinkUdpSimulator, MavlinkFlightController]]:
    port = free_udp_port()
    simulator = MavlinkUdpSimulator(
        endpoint=f"udpout:127.0.0.1:{port}",
        heartbeat_interval_s=0.05,
        telemetry_interval_s=0.05,
    )
    controller = MavlinkFlightController(
        make_udp_config(port),
        CapabilityMatrix.load(REPOSITORY_ROOT / "contracts" / "mavlink" / "capabilities.json"),
    )
    simulator.start()
    time.sleep(0.05)
    try:
        yield simulator, controller
    finally:
        controller.disconnect()
        simulator.stop()
