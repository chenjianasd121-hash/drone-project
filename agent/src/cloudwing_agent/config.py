"""Agent configuration loading and fail-closed validation."""

from __future__ import annotations

import ipaddress
import json
import math
import os
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

AGENT_ROOT = Path(__file__).resolve().parents[2]


class ConfigurationError(ValueError):
    """Raised when a configuration could enable an ambiguous or unsafe setup."""


@dataclass(frozen=True, slots=True)
class AgentConfig:
    run_mode: str = "simulation"
    connection_type: str = "udp"
    serial_port: str | None = None
    baud_rate: int | None = None
    udp_endpoint: str = "udpin:127.0.0.1:14550"
    source_system: int = 191
    source_component: int = 190
    heartbeat_timeout_ms: int = 5000
    command_ack_timeout_ms: int = 3000
    telemetry_timeout_ms: int = 3000
    allow_actuation: bool = False
    mavlink_dialect: str = "common"
    capabilities_path: str = "../contracts/mavlink/capabilities.json"
    log_level: str = "INFO"
    payload_pwm_channel: int | None = None
    payload_release_pwm_us: int | None = None
    payload_release_hold_ms: int | None = None
    payload_reset_pwm_us: int | None = None
    motor_pwm_channels: tuple[int, ...] = field(default_factory=tuple)
    telemetry_component_whitelist: tuple[int, ...] = field(default_factory=tuple)
    agent_id: str | None = None
    drone_id: str | None = None
    config_version: str | None = None
    local_event_store_path: str = "../tmp/agent-runtime/events.sqlite3"
    simulation_takeoff_altitude_m: float | None = None
    communication_type: str = "local"
    simulation_action_delay_ms: int = 0
    mqtt_host: str = "localhost"
    mqtt_port: int = 8883
    mqtt_client_id: str | None = None
    mqtt_tls: bool = True
    mqtt_ca_file: str | None = None
    mqtt_local_development: bool = False
    mqtt_username_env: str = "CLOUDWING_MQTT_USERNAME"
    mqtt_password_env: str = "CLOUDWING_MQTT_PASSWORD"
    mqtt_connect_timeout_s: float = 8.0
    mqtt_puback_timeout_s: float = 5.0
    mqtt_keepalive_s: int = 30
    mqtt_reconnect_min_s: float = 1.0
    mqtt_reconnect_max_s: float = 30.0
    mqtt_session_expiry_s: int = 86400
    mqtt_inbound_queue_size: int = 32
    mqtt_max_payload_bytes: int = 131072
    heartbeat_interval_s: float = 5.0
    health_interval_s: float = 10.0
    telemetry_interval_s: float = 1.0
    mqtt_status_expiry_s: int = 30

    @classmethod
    def from_json(cls, path: str | Path) -> AgentConfig:
        config_path = Path(path)
        with config_path.open("r", encoding="utf-8-sig") as handle:
            data = json.load(handle)
        if not isinstance(data, dict):
            raise ConfigurationError("configuration root must be a JSON object")
        channels = cls._integer_list(data, "motor_pwm_channels")
        telemetry_components = cls._integer_list(data, "telemetry_component_whitelist")
        values: dict[str, Any] = dict(data)
        values["motor_pwm_channels"] = tuple(channels)
        values["telemetry_component_whitelist"] = tuple(telemetry_components)
        config = cls(**values)
        config.validate()
        return config

    def validate(self) -> None:
        if self.communication_type not in {"local", "mqtt"}:
            raise ConfigurationError("communication_type must be local or mqtt")
        if self.communication_type == "mqtt":
            self.validate_mqtt()
        if self.run_mode not in {"simulation", "hardware"}:
            raise ConfigurationError("run_mode must be simulation or hardware")
        if self.connection_type not in {"udp", "serial"}:
            raise ConfigurationError("connection_type must be udp or serial")
        if self.connection_type == "serial" and (not self.serial_port or not self.baud_rate):
            raise ConfigurationError("serial mode requires serial_port and baud_rate")
        if self.connection_type == "udp" and not self.udp_endpoint:
            raise ConfigurationError("udp mode requires udp_endpoint")
        if not 1 <= self.source_system <= 255 or not 1 <= self.source_component <= 255:
            raise ConfigurationError("MAVLink source system/component must be in 1..255")
        for name in ("heartbeat_timeout_ms", "command_ack_timeout_ms", "telemetry_timeout_ms"):
            if getattr(self, name) <= 0:
                raise ConfigurationError(f"{name} must be greater than zero")
        if self.run_mode == "hardware" and self.connection_type != "serial":
            raise ConfigurationError(
                "hardware mode requires an explicitly configured serial connection"
            )
        if self.payload_pwm_channel is not None and not 1 <= self.payload_pwm_channel <= 16:
            raise ConfigurationError("payload_pwm_channel must be in 1..16")
        if self.payload_pwm_channel in self.motor_pwm_channels:
            raise ConfigurationError(
                "payload PWM channel conflicts with a configured motor channel"
            )
        for name in ("payload_release_pwm_us", "payload_reset_pwm_us"):
            value = getattr(self, name)
            if value is not None and not 500 <= value <= 2500:
                raise ConfigurationError(
                    f"{name} must be in the explicit bench-tested range 500..2500"
                )
        if self.payload_release_hold_ms is not None:
            if not isinstance(self.payload_release_hold_ms, int) or isinstance(
                self.payload_release_hold_ms, bool
            ):
                raise ConfigurationError("payload_release_hold_ms must be an integer")
            if self.payload_release_hold_ms <= 0:
                raise ConfigurationError("payload_release_hold_ms must be greater than zero")
        for component in self.telemetry_component_whitelist:
            if not 1 <= component <= 255:
                raise ConfigurationError("telemetry_component_whitelist values must be in 1..255")
        if len(set(self.telemetry_component_whitelist)) != len(self.telemetry_component_whitelist):
            raise ConfigurationError("telemetry_component_whitelist must not contain duplicates")

    def capabilities_file(self) -> Path:
        candidate = Path(self.capabilities_path)
        if candidate.is_absolute():
            return candidate
        return (AGENT_ROOT / candidate).resolve()

    def validate_core(self) -> None:
        self.validate()
        if self.run_mode != "simulation":
            raise ConfigurationError("AgentCore delivery is simulation-only; hardware is blocked")
        if not self.agent_id or not self.drone_id or not self.config_version:
            raise ConfigurationError("AgentCore requires agent_id, drone_id and config_version")
        if not self.local_event_store_path:
            raise ConfigurationError("local_event_store_path is required")
        altitude = self.simulation_takeoff_altitude_m
        if altitude is None or not 0 < altitude < float("inf"):
            raise ConfigurationError("simulation_takeoff_altitude_m must be explicitly positive")

    def validate_mqtt(self) -> None:
        for value in (self.agent_id, self.drone_id, self.mqtt_client_id):
            if not value or not value.strip() or any(c in value for c in ("/", "+", "#", "\x00")):
                raise ConfigurationError("MQTT requires nonempty safe agent/drone/client IDs")
        if not isinstance(self.mqtt_tls, bool) or not isinstance(self.mqtt_local_development, bool):
            raise ConfigurationError("MQTT TLS/development switches must be booleans")
        if not self.mqtt_host or "://" in self.mqtt_host:
            raise ConfigurationError("mqtt_host must be a hostname, not a URL")
        if self.mqtt_local_development:
            try:
                loopback = ipaddress.ip_address(self.mqtt_host).is_loopback
            except ValueError:
                loopback = False
            if not loopback:
                raise ConfigurationError("local development requires a literal loopback IP")
        elif not self.mqtt_tls:
            raise ConfigurationError("TLS is required outside explicit loopback development")
        for name in (
            "mqtt_connect_timeout_s",
            "mqtt_puback_timeout_s",
            "mqtt_reconnect_min_s",
            "mqtt_reconnect_max_s",
            "heartbeat_interval_s",
            "health_interval_s",
            "telemetry_interval_s",
        ):
            value = getattr(self, name)
            if (
                isinstance(value, bool)
                or not isinstance(value, (int, float))
                or not math.isfinite(value)
                or value <= 0
            ):
                raise ConfigurationError(f"{name} must be positive and finite")
        for name in (
            "mqtt_port",
            "mqtt_keepalive_s",
            "mqtt_session_expiry_s",
            "mqtt_inbound_queue_size",
            "mqtt_max_payload_bytes",
            "mqtt_status_expiry_s",
        ):
            value = getattr(self, name)
            if type(value) is not int or value <= 0:
                raise ConfigurationError(f"{name} must be a positive integer")
        if self.mqtt_port > 65535 or self.mqtt_keepalive_s > 65535:
            raise ConfigurationError("MQTT port/keepalive exceeds protocol range")
        if self.mqtt_reconnect_max_s < self.mqtt_reconnect_min_s:
            raise ConfigurationError("MQTT reconnect maximum is below minimum")
        if not 1 <= self.mqtt_inbound_queue_size <= 65535:
            raise ConfigurationError("MQTT receive queue must be in 1..65535")
        if self.simulation_action_delay_ms < 0:
            raise ConfigurationError("simulation_action_delay_ms must not be negative")

    def mqtt_credentials(self) -> tuple[str | None, str | None]:
        username = os.environ.get(self.mqtt_username_env)
        password = os.environ.get(self.mqtt_password_env)
        if bool(username) != bool(password):
            raise ConfigurationError(
                "both MQTT username and password environment variables are required"
            )
        if not self.mqtt_local_development and not username:
            raise ConfigurationError(
                "device MQTT credentials are required; Dashboard admin is not a device account"
            )
        return username, password

    def event_store_file(self) -> Path:
        candidate = Path(self.local_event_store_path)
        return (candidate if candidate.is_absolute() else AGENT_ROOT / candidate).resolve()

    @staticmethod
    def _integer_list(data: dict[str, Any], name: str) -> list[int]:
        values = data.get(name, [])
        if not isinstance(values, list) or not all(
            isinstance(item, int) and not isinstance(item, bool) for item in values
        ):
            raise ConfigurationError(f"{name} must be an integer array")
        return values
