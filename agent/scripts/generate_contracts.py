#!/usr/bin/env python3
"""Generate Python shared enums from the repository domain contract."""

from __future__ import annotations

import argparse
import hashlib
import json
import pprint
from pathlib import Path
from typing import Any

AGENT_ROOT = Path(__file__).resolve().parents[1]
REPOSITORY_ROOT = AGENT_ROOT.parent
DEFAULT_CONTRACT = REPOSITORY_ROOT / "contracts" / "schemas" / "domain.json"
DEFAULT_OUTPUT = AGENT_ROOT / "src" / "cloudwing_agent" / "generated" / "domain_models.py"
MQTT_CONTRACT = REPOSITORY_ROOT / "contracts" / "messages" / "mqtt.json"
STATE_CONTRACT = REPOSITORY_ROOT / "contracts" / "state-machines.json"

CONTROLLED_ENUMS = (
    "RoleCode",
    "OrderStatus",
    "MissionStatus",
    "CommandStatus",
    "DroneStatus",
    "AgentStatus",
    "MediaStreamStatus",
)


def load_contract(path: Path) -> dict[str, Any]:
    with path.open("r", encoding="utf-8") as handle:
        value = json.load(handle)
    if not isinstance(value, dict):
        raise ValueError("domain contract must be a JSON object")
    return value


def contract_digest(contract: dict[str, Any]) -> str:
    canonical = json.dumps(contract, ensure_ascii=True, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def render(contract: dict[str, Any]) -> str:
    definitions = contract.get("$defs")
    if not isinstance(definitions, dict):
        raise ValueError("domain contract is missing $defs")

    lines = [
        '"""AUTO-GENERATED from contracts/schemas/domain.json. DO NOT EDIT."""',
        "",
        "from __future__ import annotations",
        "",
        "import json",
        "from dataclasses import dataclass",
        "from enum import Enum",
        "from typing import Any, ClassVar",
        "",
        "from cloudwing_agent.contract_model import ContractModel",
        "",
        f'CONTRACT_SHA256 = "{contract_digest(contract)}"',
        "",
    ]
    exported: list[str] = ["CONTRACT_SHA256"]
    for name in CONTROLLED_ENUMS:
        schema = definitions.get(name)
        if not isinstance(schema, dict):
            raise ValueError(f"domain contract is missing {name}")
        values = schema.get("enum")
        if (
            not isinstance(values, list)
            or not values
            or not all(isinstance(value, str) for value in values)
        ):
            raise ValueError(f"{name} must define a non-empty string enum")
        lines.append(f"class {name}(str, Enum):")
        for value in values:
            lines.append(f'    {value} = "{value}"')
        lines.append("")
        exported.append(name)

    mqtt = load_contract(MQTT_CONTRACT)
    machines = load_contract(STATE_CONTRACT)
    schemas = dict(definitions)
    schemas["MessageEnvelope"] = {"type": "object", **mqtt["envelope"]}
    schemas.update({name: {"type": "object", **s} for name, s in mqtt["payloads"].items()})
    lines.extend(
        [
            f'MQTT_CONTRACT_SHA256 = "{contract_digest(mqtt)}"',
            "MQTT_TOPICS: list[dict[str, Any]] = json.loads(r'''"
            + json.dumps(mqtt["topics"], indent=2)
            + "''')",
            f'MQTT_SCHEMA_VERSION = "{mqtt["schema_version"]}"',
            f'STATE_CONTRACT_SHA256 = "{contract_digest(machines)}"',
            "SCHEMAS: dict[str, Any] = json.loads(r'''" + json.dumps(schemas, indent=2) + "''')",
            "STATE_MACHINES: dict[str, Any] = "
            + pprint.pformat(machines["machines"], width=96, sort_dicts=False),
            "",
        ]
    )
    model_names = (
        "MissionSummary",
        "MissionEvent",
        "VisionStatusPayload",
        "TelemetryPayload",
        "MessageEnvelope",
        *mqtt["payloads"],
    )
    for name in model_names:
        schema = schemas[name]
        lines.extend(
            [
                "@dataclass(frozen=True, slots=True, kw_only=True)",
                f"class {name}(ContractModel):",
                f'    schema_name: ClassVar[str] = "{name}"',
            ]
        )
        for field_name, field_schema in schema["properties"].items():
            annotation = python_type(field_schema)
            default = ""
            if field_name not in schema.get("required", []):
                if "None" not in annotation:
                    annotation += " | None"
                default = " = None"
            lines.append(f"    {field_name}: {annotation}{default}")
        lines.append("")
        exported.append(name)
    lines.append("__all__ = [")
    exported.extend(
        [
            "SCHEMAS",
            "STATE_MACHINES",
            "MQTT_CONTRACT_SHA256",
            "STATE_CONTRACT_SHA256",
            "MQTT_TOPICS",
            "MQTT_SCHEMA_VERSION",
        ]
    )
    lines.extend(f'    "{name}",' for name in exported)
    lines.extend(["]", ""])
    return "\n".join(lines)


def python_type(schema: dict[str, Any]) -> str:
    if "$ref" in schema:
        return str(schema["$ref"].rsplit("/", 1)[-1])
    names = {
        "string": "str",
        "integer": "int",
        "number": "float",
        "boolean": "bool",
        "object": "dict[str, Any]",
        "null": "None",
        "array": "list[Any]",
    }
    types = schema.get("type", "object")
    if isinstance(types, list):
        return " | ".join(names[item] for item in types)
    return names[types]


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--contract", type=Path, default=DEFAULT_CONTRACT)
    parser.add_argument("--output", type=Path, default=DEFAULT_OUTPUT)
    parser.add_argument(
        "--check", action="store_true", help="fail when the generated file is stale"
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    expected = render(load_contract(args.contract.resolve()))
    output = args.output.resolve()
    if args.check:
        if not output.is_file() or output.read_text(encoding="utf-8") != expected:
            print(f"generated contract file is stale: {output}")
            return 1
        print(f"generated contract file is current: {output}")
        return 0
    output.parent.mkdir(parents=True, exist_ok=True)
    output.write_text(expected, encoding="utf-8", newline="\n")
    print(f"generated: {output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
