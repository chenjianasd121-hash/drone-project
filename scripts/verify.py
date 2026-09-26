#!/usr/bin/env python3
"""CloudWing contract and repository verifier.

Exit code 0 means all requested checks passed. Any violation exits non-zero.
The script intentionally uses only the Python standard library so it can run
before the application modules and their dependencies exist.
"""

from __future__ import annotations

import argparse
import json
import re
import subprocess
import sys
from pathlib import Path
from typing import Any, Callable


ROOT = Path(__file__).resolve().parents[1]

FILES = {
    "tdd": ROOT / "docs" / "TDD.md",
    "domain": ROOT / "contracts" / "schemas" / "domain.json",
    "openapi": ROOT / "contracts" / "openapi" / "cloudwing-api.json",
    "http": ROOT / "contracts" / "schemas" / "http.json",
    "backend_rules": ROOT / "docs" / "后端开发规范.md",
    "api_document": ROOT / "docs" / "接口文档-v0.1.md",
    "apifox": ROOT / "contracts" / "openapi" / "generated" / "cloudwing-apifox.json",
    "mqtt": ROOT / "contracts" / "messages" / "mqtt.json",
    "websocket": ROOT / "contracts" / "messages" / "websocket.json",
    "states": ROOT / "contracts" / "state-machines.json",
    "database": ROOT / "contracts" / "database" / "compatibility.json",
    "mavlink": ROOT / "contracts" / "mavlink" / "capabilities.json",
    "maps": ROOT / "contracts" / "maps" / "coordinate-system.json",
    "media": ROOT / "contracts" / "media" / "stream-profile.json",
    "smoke": ROOT / "quality" / "smoke-scenarios.json",
}

CONTROLLED_ENUMS = (
    "RoleCode",
    "OrderStatus",
    "MissionStatus",
    "CommandStatus",
    "DroneStatus",
    "AgentStatus",
    "MediaStreamStatus",
)

IGNORED_SOURCE_DIRS = {
    ".cache",
    ".mypy_cache",
    ".nox",
    ".pytest_cache",
    ".ruff_cache",
    ".tox",
    ".venv",
    "build",
    "dist",
    "node_modules",
    "target",
    "venv",
}

FIELD_RE = re.compile(r"^[a-z][a-z0-9]*(?:_[a-z0-9]+)*$")
MIGRATION_RE_DEFAULT = r"^V[0-9]+(?:_[0-9]+)*__[a-z0-9_]+\.sql$"


class CheckFailure(Exception):
    pass


def load_json(path: Path) -> Any:
    try:
        with path.open("r", encoding="utf-8") as handle:
            return json.load(handle)
    except FileNotFoundError as exc:
        raise CheckFailure(f"required file is missing: {path.relative_to(ROOT)}") from exc
    except json.JSONDecodeError as exc:
        raise CheckFailure(
            f"invalid JSON in {path.relative_to(ROOT)}:{exc.lineno}:{exc.colno}: {exc.msg}"
        ) from exc


def require(condition: bool, message: str) -> None:
    if not condition:
        raise CheckFailure(message)


def walk_refs(value: Any) -> list[str]:
    refs: list[str] = []
    if isinstance(value, dict):
        for key, child in value.items():
            if key == "$ref" and isinstance(child, str):
                refs.append(child)
            else:
                refs.extend(walk_refs(child))
    elif isinstance(value, list):
        for child in value:
            refs.extend(walk_refs(child))
    return refs


def resolve_external_ref(base_file: Path, ref: str) -> None:
    if ref.startswith("#") or "://" in ref:
        return
    path_part, _, fragment = ref.partition("#")
    target = (base_file.parent / path_part).resolve()
    require(target.is_file(), f"unresolved $ref in {base_file.relative_to(ROOT)}: {ref}")
    document = load_json(target)
    if not fragment:
        return
    cursor: Any = document
    for raw_token in fragment.lstrip("/").split("/"):
        token = raw_token.replace("~1", "/").replace("~0", "~")
        require(isinstance(cursor, dict) and token in cursor, f"invalid $ref fragment: {ref}")
        cursor = cursor[token]


def resolve_repo_pointer(reference: str) -> Any:
    path_part, _, fragment = reference.partition("#")
    target = (ROOT / path_part).resolve()
    require(target.is_file() and ROOT in target.parents, f"invalid repository reference: {reference}")
    cursor: Any = load_json(target)
    if fragment:
        for raw_token in fragment.lstrip("/").split("/"):
            token = raw_token.replace("~1", "/").replace("~0", "~")
            require(isinstance(cursor, dict) and token in cursor, f"invalid repository pointer: {reference}")
            cursor = cursor[token]
    return cursor


def check_required_files() -> None:
    missing = [str(path.relative_to(ROOT)) for path in FILES.values() if not path.is_file()]
    require(not missing, "missing required files: " + ", ".join(missing))


def check_tdd_rules() -> None:
    text = FILES["tdd"].read_text(encoding="utf-8")
    rules = re.findall(r"^### 0\.\d+ ENG-(\d{2})：", text, flags=re.MULTILINE)
    require(len(rules) >= 8, "TDD chapter 0 must contain at least 8 ENG rules")
    require(len(rules) == len(set(rules)), "TDD contains duplicate ENG rule numbers")
    for rule in rules:
        marker = f"ENG-{rule}"
        start = text.index(marker)
        next_rule = re.search(r"^### 0\.\d+ ENG-", text[start + len(marker) :], flags=re.MULTILINE)
        end = start + len(marker) + next_rule.start() if next_rule else text.find("## 第 1 章", start)
        section = text[start:end]
        require("**结构性约束**" in section, f"{marker} lacks structural constraint")
        require("**机器化验收**" in section, f"{marker} lacks machine acceptance")
        require("scripts/" in section or "mvnw" in section or "pytest" in section, f"{marker} lacks command")


def check_shared_definitions() -> None:
    domain = load_json(FILES["domain"])
    definitions = domain.get("$defs", {})
    for name in CONTROLLED_ENUMS:
        require(name in definitions, f"missing controlled enum: {name}")
        values = definitions[name].get("enum")
        require(isinstance(values, list) and values, f"controlled enum has no values: {name}")
        require(len(values) == len(set(values)), f"controlled enum contains duplicate values: {name}")

    states = load_json(FILES["states"])["machines"]
    for machine_name, machine in states.items():
        require(machine_name in definitions, f"state machine has no shared enum: {machine_name}")
        enum_values = set(definitions[machine_name]["enum"])
        used = {machine["initial"], *machine.get("terminal", [])}
        for source, target in machine.get("transitions", []):
            used.add(source)
            used.add(target)
        require(used == enum_values, f"{machine_name} enum and transition states differ: {sorted(enum_values ^ used)}")

    enum_patterns = [
        re.compile(rf"\b(?:enum|class)\s+{re.escape(name)}\b") for name in CONTROLLED_ENUMS
    ]
    violations: list[str] = []
    for module in ("web", "server", "agent"):
        module_path = ROOT / module
        if not module_path.exists():
            continue
        for source in module_path.rglob("*"):
            if not source.is_file() or source.suffix not in {".java", ".kt", ".ts", ".tsx", ".py"}:
                continue
            if any(part in IGNORED_SOURCE_DIRS for part in source.relative_to(module_path).parts):
                continue
            if "generated" in source.parts:
                continue
            text = source.read_text(encoding="utf-8", errors="ignore")
            if any(pattern.search(text) for pattern in enum_patterns):
                violations.append(str(source.relative_to(ROOT)))
    require(not violations, "controlled enums redeclared outside generated code: " + ", ".join(violations))


def check_api_contract() -> None:
    api = load_json(FILES["openapi"])
    require(api.get("openapi", "").startswith("3.1"), "OpenAPI must use version 3.1")
    paths = api.get("paths")
    require(isinstance(paths, dict) and paths, "OpenAPI paths must not be empty")
    operation_ids: list[str] = []
    for path_name, path_item in paths.items():
        require(path_name.startswith("/"), f"invalid OpenAPI path: {path_name}")
        for method, operation in path_item.items():
            if method.lower() not in {"get", "post", "put", "patch", "delete"}:
                continue
            operation_id = operation.get("operationId")
            require(operation_id, f"missing operationId: {method.upper()} {path_name}")
            operation_ids.append(operation_id)
            require(operation.get("responses"), f"missing responses: {operation_id}")
    require(len(operation_ids) == len(set(operation_ids)), "duplicate OpenAPI operationId")
    refs = walk_refs(api)
    require(any("domain.json" in ref for ref in refs), "OpenAPI must reference shared domain schema")
    for ref in refs:
        resolve_external_ref(FILES["openapi"], ref)


def check_document_contract() -> None:
    lines = FILES["tdd"].read_text(encoding="utf-8").splitlines()
    marker_re = re.compile(r"^<!-- CONTRACT_FIELDS: (.+) -->$")
    checked = 0
    for index, line in enumerate(lines):
        match = marker_re.match(line.strip())
        if not match:
            continue
        reference = match.group(1).strip()
        node = resolve_repo_pointer(reference)
        properties = node.get("properties") if isinstance(node, dict) else None
        require(isinstance(properties, dict), f"contract marker has no properties: {reference}")
        documented: list[str] = []
        cursor = index + 1
        while cursor < len(lines) and not lines[cursor].lstrip().startswith("|"):
            cursor += 1
        require(cursor < len(lines), f"contract marker is not followed by a table: {reference}")
        while cursor < len(lines) and lines[cursor].lstrip().startswith("|"):
            row = lines[cursor].strip()
            field_match = re.match(r"^\|\s*`([^`]+)`\s*\|", row)
            if field_match:
                documented.append(field_match.group(1))
            cursor += 1
        actual = set(properties)
        stated = set(documented)
        require(actual == stated, f"TDD field table differs from {reference}: missing={sorted(actual - stated)}, extra={sorted(stated - actual)}")
        require(len(documented) == len(stated), f"TDD field table contains duplicates: {reference}")
        checked += 1
    require(checked >= 10, "too few TDD field tables are bound to machine contracts")


def check_api_exports() -> None:
    from export_api import export

    export(check=True)


def check_message_contract() -> None:
    mqtt = load_json(FILES["mqtt"])
    required_envelope = {
        "schema_version",
        "message_id",
        "message_type",
        "occurred_at",
        "producer",
        "trace_id",
        "payload",
    }
    actual = set(mqtt.get("envelope", {}).get("required", []))
    require(required_envelope <= actual, f"MQTT envelope is missing: {sorted(required_envelope - actual)}")
    topics = mqtt.get("topics", [])
    names = [topic.get("name") for topic in topics]
    require(len(names) == len(set(names)), "MQTT topic names must be unique")
    command_topics = [topic for topic in topics if topic.get("direction") == "SERVER_TO_AGENT"]
    require(command_topics, "at least one server-to-agent command topic is required")
    require(all(topic.get("retained") is False for topic in command_topics), "command topics must not be retained")
    command = mqtt.get("payloads", {}).get("MissionCommand", {})
    required_command = {
        "command_id",
        "command_type",
        "issued_at",
        "expires_at",
        "expected_mission_version",
        "config_version",
    }
    require(required_command <= set(command.get("required", [])), "MissionCommand required fields are incomplete")
    ack = mqtt.get("payloads", {}).get("CommandAck", {})
    require("status" in ack.get("properties", {}), "CommandAck must define status")
    for ref in walk_refs(mqtt):
        resolve_external_ref(FILES["mqtt"], ref)

    websocket = load_json(FILES["websocket"])
    required_event = {"event_id", "sequence", "occurred_at", "data"}
    require(required_event <= set(websocket.get("event_required", [])), "WebSocket event envelope is incomplete")
    destinations = [item.get("name") for item in websocket.get("destinations", [])]
    require(len(destinations) == len(set(destinations)), "WebSocket destinations must be unique")


def check_migration_policy() -> None:
    policy = load_json(FILES["database"])
    require(policy.get("migration_tool") == "Flyway", "database migration tool must be Flyway")
    require(policy.get("database", "").startswith("MySQL"), "database must be MySQL")
    require(policy.get("timezone") == "UTC", "database timezone must be UTC")
    pattern = re.compile(policy.get("migration_pattern", MIGRATION_RE_DEFAULT))
    migration_dir = ROOT / policy["migration_path"]
    if not migration_dir.exists():
        return
    files = [path for path in migration_dir.iterdir() if path.is_file()]
    invalid = [path.name for path in files if not pattern.fullmatch(path.name)]
    require(not invalid, "invalid Flyway migration names: " + ", ".join(invalid))
    versions: list[str] = []
    for path in files:
        version = path.name.split("__", 1)[0]
        versions.append(version)
        require(path.stat().st_size > 0, f"empty migration file: {path.relative_to(ROOT)}")
    require(len(versions) == len(set(versions)), "duplicate Flyway migration versions")
    import hashlib
    checksums = policy.get("migration_checksums", {})
    for path in files:
        require(path.name in checksums, "migration checksum not registered: " + path.name)
        require(hashlib.sha256(path.read_bytes()).hexdigest() == checksums[path.name], "migration checksum drift: " + path.name)


def check_state_machine() -> None:
    check_shared_definitions()
    states = load_json(FILES["states"])["machines"]
    for name, machine in states.items():
        terminal = set(machine["terminal"])
        outgoing = {source for source, _ in machine["transitions"]}
        require(not (terminal & outgoing), f"terminal states have outgoing transitions in {name}")
        transitions = [tuple(item) for item in machine["transitions"]]
        require(len(transitions) == len(set(transitions)), f"duplicate transitions in {name}")


def check_mavlink_boundary() -> None:
    contract = load_json(FILES["mavlink"])
    allowed = set(contract.get("allowed_statuses", []))
    require(allowed, "MAVLink allowed statuses must not be empty")
    require(contract.get("safety", {}).get("allow_actuation_default") is False, "allow_actuation must default to false")
    require(contract.get("safety", {}).get("ack_is_completion") is False, "MAVLink ACK must not equal completion")
    for name, capability in contract.get("capabilities", {}).items():
        require(capability.get("status") in allowed, f"invalid MAVLink capability status: {name}")

    agent = ROOT / "agent"
    if not agent.exists():
        return
    forbidden = re.compile(r"\b(pymavlink|mavutil|MAV_CMD_|COMMAND_LONG|serial\.Serial)\b")
    violations: list[str] = []
    for source in agent.rglob("*.py"):
        relative_parts = source.relative_to(agent).parts
        if any(part in IGNORED_SOURCE_DIRS for part in relative_parts):
            continue
        if "generated" in relative_parts or "tests" in relative_parts or "flight" in relative_parts:
            continue
        if forbidden.search(source.read_text(encoding="utf-8", errors="ignore")):
            violations.append(str(source.relative_to(ROOT)))
    require(not violations, "raw MAVLink/serial usage outside agent flight module: " + ", ".join(violations))


def collect_schema_properties(value: Any) -> list[str]:
    names: list[str] = []
    if isinstance(value, dict):
        properties = value.get("properties")
        if isinstance(properties, dict):
            names.extend(properties.keys())
        for child in value.values():
            names.extend(collect_schema_properties(child))
    elif isinstance(value, list):
        for child in value:
            names.extend(collect_schema_properties(child))
    return names


def check_naming() -> None:
    documents = [load_json(FILES["domain"]), load_json(FILES["http"]), load_json(FILES["mqtt"])]
    fields: list[str] = []
    for document in documents:
        fields.extend(collect_schema_properties(document))
    invalid = sorted({field for field in fields if not FIELD_RE.fullmatch(field)})
    require(not invalid, "contract fields must use snake_case: " + ", ".join(invalid))
    coordinate = load_json(FILES["maps"])
    require(coordinate.get("canonical_coordinate_system") == "WGS84", "canonical coordinates must be WGS84")
    require(
        coordinate.get("canonical_fields") == ["latitude_deg", "longitude_deg"],
        "canonical coordinate fields must be latitude_deg/longitude_deg",
    )
    for field in fields:
        if field.endswith("_id") or field in {"id"}:
            continue
        if field in {"latitude", "longitude", "lat", "lng", "lon"}:
            raise CheckFailure(f"ambiguous coordinate field is forbidden: {field}")
    property_nodes: list[tuple[str, dict[str, Any]]] = []

    def collect_nodes(value: Any) -> None:
        if isinstance(value, dict):
            props = value.get("properties")
            if isinstance(props, dict):
                property_nodes.extend((name, schema) for name, schema in props.items() if isinstance(schema, dict))
            for child in value.values():
                collect_nodes(child)
        elif isinstance(value, list):
            for child in value:
                collect_nodes(child)

    for document in documents:
        collect_nodes(document)
    physical_tokens = {
        "weight": ("_kg",),
        "altitude": ("_m",),
        "speed": ("_m_s",),
        "heading": ("_deg",),
        "roll": ("_deg",),
        "pitch": ("_deg",),
        "yaw": ("_deg",),
        "voltage": ("_v",),
        "current": ("_a",),
        "remaining": ("_pct",),
        "offset": ("_m",),
        "latitude": ("_deg",),
        "longitude": ("_deg",),
    }
    for field, schema in property_nodes:
        if schema.get("format") == "date-time":
            require(field.endswith("_at") or field.endswith("_until"), f"date-time field needs _at or _until: {field}")
        schema_type = schema.get("type")
        numeric = (isinstance(schema_type, str) and schema_type in {"number", "integer"}) or (
            isinstance(schema_type, list) and any(item in {"number", "integer"} for item in schema_type)
        )
        if not numeric:
            continue
        for token, suffixes in physical_tokens.items():
            if token in field:
                require(field.endswith(suffixes), f"physical numeric field lacks unit suffix: {field}")


def check_module_checks() -> None:
    for module in ("web", "server", "agent"):
        module_path = ROOT / module
        if not module_path.exists():
            continue
        manifest_path = module_path / "module-check.json"
        require(manifest_path.is_file(), f"{module}/module-check.json is required")
        manifest = load_json(manifest_path)
        commands = manifest.get("commands")
        require(isinstance(commands, list) and commands, f"{module} module check commands must not be empty")
        for item in commands:
            require(item.get("name") and item.get("command"), f"invalid command entry in {module}/module-check.json")
            command = item["command"]
            require("|| true" not in command and "; exit 0" not in command, f"{module} command masks failures: {command}")


def check_generated_drift() -> None:
    server_generator = ROOT / "server" / "scripts" / "generate_contracts.py"
    if server_generator.is_file():
        python = ROOT / "agent" / ".venv" / "Scripts" / "python.exe"
        result = subprocess.run([str(python) if python.is_file() else sys.executable, "-B", str(server_generator), "--check"], cwd=ROOT, capture_output=True, text=True)
        require(result.returncode == 0, "Java generated drift: " + result.stdout + result.stderr)
    for module in ("web", "server", "agent"):
        generated = ROOT / module / "generated"
        if not generated.exists():
            continue
        manifest = generated / "generated-manifest.json"
        require(manifest.is_file(), f"missing generated manifest: {manifest.relative_to(ROOT)}")
        data = load_json(manifest)
        require(data.get("contract_version"), f"generated manifest lacks contract_version: {manifest.relative_to(ROOT)}")
        require(isinstance(data.get("files"), list), f"generated manifest lacks files: {manifest.relative_to(ROOT)}")


def check_smoke_contract() -> None:
    smoke = load_json(FILES["smoke"])
    required = set(smoke.get("required_scenarios", []))
    scenarios = smoke.get("scenarios", {})
    require(required, "required smoke scenarios must not be empty")
    require(required <= set(scenarios), "missing smoke scenarios: " + ", ".join(sorted(required - set(scenarios))))
    for name, scenario in scenarios.items():
        steps = scenario.get("steps")
        require(isinstance(steps, list) and steps, f"smoke scenario has no steps: {name}")
        require(len(steps) == len(set(steps)), f"smoke scenario has duplicate steps: {name}")


CHECKS: dict[str, Callable[[], None]] = {
    "required-files": check_required_files,
    "tdd-rules": check_tdd_rules,
    "shared-definitions": check_shared_definitions,
    "api-contract": check_api_contract,
    "document-contract": check_document_contract,
    "api-exports": check_api_exports,
    "message-contract": check_message_contract,
    "migration-policy": check_migration_policy,
    "state-machine": check_state_machine,
    "mavlink-boundary": check_mavlink_boundary,
    "naming": check_naming,
    "module-checks": check_module_checks,
    "generated-drift": check_generated_drift,
    "smoke-contract": check_smoke_contract,
}


def run_check(name: str) -> None:
    CHECKS[name]()
    print(f"[PASS] {name}")


def run_modules() -> None:
    check_module_checks()
    executed = 0
    for module in ("web", "server", "agent"):
        module_path = ROOT / module
        if not module_path.exists():
            continue
        manifest = load_json(module_path / "module-check.json")
        for item in manifest["commands"]:
            executed += 1
            print(f"[RUN ] {module}: {item['name']} -> {item['command']}")
            result = subprocess.run(item["command"], cwd=module_path, shell=True)
            if result.returncode != 0:
                raise CheckFailure(f"module command failed ({result.returncode}): {module}/{item['name']}")
    if executed == 0:
        print("[PASS] no application modules exist yet; module runner has nothing to execute")


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Verify CloudWing contracts and repository rules")
    parser.add_argument("--check", choices=["all", *CHECKS.keys()], default="all")
    parser.add_argument("--run-modules", action="store_true", help="run commands from module-check.json files")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    try:
        if args.check == "all":
            for name in CHECKS:
                run_check(name)
        else:
            run_check(args.check)
        if args.run_modules:
            run_modules()
        print("[GREEN] CloudWing verification completed")
        return 0
    except CheckFailure as exc:
        print(f"[FAIL] {exc}", file=sys.stderr)
        return 1
    except Exception as exc:  # Fail closed for unexpected verifier errors.
        print(f"[ERROR] verifier crashed: {exc}", file=sys.stderr)
        return 2


if __name__ == "__main__":
    raise SystemExit(main())
