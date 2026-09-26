from __future__ import annotations

import json
from pathlib import Path

import pytest

from cloudwing_agent.config import AgentConfig, ConfigurationError


def test_actuation_defaults_to_false() -> None:
    assert AgentConfig().allow_actuation is False
    assert AgentConfig().payload_release_hold_ms is None
    assert AgentConfig().telemetry_component_whitelist == ()


def test_serial_requires_port_and_baud_rate() -> None:
    with pytest.raises(ConfigurationError, match="serial_port and baud_rate"):
        AgentConfig(connection_type="serial").validate()


def test_hardware_mode_requires_serial() -> None:
    with pytest.raises(ConfigurationError, match="hardware mode requires"):
        AgentConfig(run_mode="hardware", connection_type="udp").validate()


def test_payload_channel_cannot_conflict_with_motor(tmp_path: Path) -> None:
    path = tmp_path / "agent.json"
    path.write_text(
        json.dumps(
            {
                "connection_type": "udp",
                "payload_pwm_channel": 4,
                "motor_pwm_channels": [1, 2, 3, 4],
            }
        ),
        encoding="utf-8",
    )
    with pytest.raises(ConfigurationError, match="conflicts"):
        AgentConfig.from_json(path)


def test_payload_hold_must_be_explicitly_positive() -> None:
    with pytest.raises(ConfigurationError, match="greater than zero"):
        AgentConfig(payload_release_hold_ms=0).validate()
    with pytest.raises(ConfigurationError, match="must be an integer"):
        AgentConfig(payload_release_hold_ms=1.5).validate()  # type: ignore[arg-type]


def test_telemetry_component_whitelist_is_explicit_and_valid(tmp_path: Path) -> None:
    path = tmp_path / "agent.json"
    path.write_text(
        json.dumps(
            {
                "connection_type": "udp",
                "telemetry_component_whitelist": [42, 43],
            }
        ),
        encoding="utf-8",
    )
    assert AgentConfig.from_json(path).telemetry_component_whitelist == (42, 43)
    with pytest.raises(ConfigurationError, match="1..255"):
        AgentConfig(telemetry_component_whitelist=(0,)).validate()
