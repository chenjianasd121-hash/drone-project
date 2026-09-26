"""MQTT routes come only from the generated shared contract."""

from __future__ import annotations

import json
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any

from cloudwing_agent.contract_model import ContractValidationError, parse_utc, validate_value
from cloudwing_agent.generated.domain_models import (
    MQTT_SCHEMA_VERSION,
    MQTT_TOPICS,
    SCHEMAS,
    MessageEnvelope,
    MissionCommand,
    MissionSummary,
)


@dataclass(frozen=True, slots=True)
class Route:
    topic: str
    qos: int
    retained: bool
    direction: str


def definition(message_type: str) -> dict[str, Any]:
    for item in MQTT_TOPICS:
        name = item.get("payload") or item.get("payload_ref", "").rsplit("/", 1)[-1]
        if name == message_type:
            return item
    raise ContractValidationError("message type has no MQTT route")


def route_for(envelope: MessageEnvelope) -> Route:
    item = definition(envelope.message_type)
    bindings = {
        "agent_id": envelope.agent_id,
        "drone_id": envelope.drone_id,
        "mission_id": envelope.mission_id,
    }
    for field, value in bindings.items():
        if "{" + field + "}" in item["name"]:
            if not value or any(c in value for c in ("/", "+", "#", "\x00")):
                raise ContractValidationError("missing or unsafe MQTT topic binding")
    return Route(item["name"].format(**bindings), item["qos"], item["retained"], item["direction"])


def command_topic(agent_id: str) -> str:
    return str(definition("MissionCommand")["name"].format(agent_id=agent_id))


def is_latest(message_type: str) -> bool:
    item = definition(message_type)
    return bool(item["retained"] or item["qos"] == 0)


def remaining_lifetime(envelope: MessageEnvelope, maximum_s: float) -> float:
    now = datetime.now(timezone.utc)
    captured = parse_utc(envelope.payload.get("captured_at", envelope.occurred_at))
    remaining = maximum_s - max(0.0, (now - captured).total_seconds())
    if "valid_until" in envelope.payload:
        remaining = min(
            remaining, (parse_utc(envelope.payload["valid_until"]) - now).total_seconds()
        )
    return remaining


def decode_command(payload: bytes, *, agent_id: str, drone_id: str) -> MessageEnvelope:
    def pairs(items: list[tuple[str, Any]]) -> dict[str, Any]:
        result: dict[str, Any] = {}
        for name, value in items:
            if name in result:
                raise ContractValidationError("duplicate JSON field")
            result[name] = value
        return result

    data = json.loads(payload.decode("utf-8"), object_pairs_hook=pairs)
    if not isinstance(data, dict):
        raise ContractValidationError("envelope must be an object")
    envelope = MessageEnvelope.from_dict(data)
    if (
        envelope.schema_version != MQTT_SCHEMA_VERSION
        or envelope.producer != "SERVER"
        or envelope.message_type != "MissionCommand"
        or envelope.agent_id != agent_id
        or envelope.drone_id != drone_id
        or not envelope.message_id.strip()
        or not envelope.trace_id.strip()
    ):
        raise ContractValidationError("invalid command envelope source, binding or version")
    command = MissionCommand.from_dict(envelope.payload)
    if not command.command_id.strip():
        raise ContractValidationError("empty command_id")
    if command.mission is not None:
        snapshot = MissionSummary.from_dict(command.mission)
        if (
            snapshot.agent_id != agent_id
            or snapshot.drone_id != drone_id
            or snapshot.mission_id != envelope.mission_id
        ):
            raise ContractValidationError("mission snapshot binding differs")
    route_for(envelope)
    return envelope


def validate_outbound(envelope: MessageEnvelope, agent_id: str, drone_id: str) -> Route:
    route = route_for(envelope)
    if (
        route.direction != "AGENT_TO_SERVER"
        or envelope.producer != "AGENT"
        or envelope.agent_id != agent_id
        or envelope.drone_id != drone_id
        or envelope.schema_version != MQTT_SCHEMA_VERSION
    ):
        raise ContractValidationError("outbound binding/direction differs")
    validate_value(envelope.payload, SCHEMAS[envelope.message_type], envelope.message_type)
    return route
