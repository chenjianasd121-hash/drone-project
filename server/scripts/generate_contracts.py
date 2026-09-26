"""Deterministic Java 17 records, Spring API interfaces and contract resources."""
from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))
from export_api import build_bundle, operations, resolve  # noqa: E402

OUT = ROOT / "server/target/generated-sources/contracts/com/cloudwing/server/generated"
RES = ROOT / "server/target/classes/contracts"


def camel(value):
    words = value.replace("-", "_").split("_")
    return words[0] + "".join(w.title() for w in words[1:])


def generate():
    bundle = build_bundle()
    schemas = dict(bundle["components"]["schemas"])
    domain = json.loads((ROOT / "contracts/schemas/domain.json").read_text(encoding="utf-8"))
    mqtt = json.loads((ROOT / "contracts/messages/mqtt.json").read_text(encoding="utf-8"))
    states = json.loads((ROOT / "contracts/state-machines.json").read_text(encoding="utf-8"))
    schemas.update(domain["$defs"])
    schemas.update({name: {"type": "object", **s} for name, s in mqtt["payloads"].items()})
    schemas["MessageEnvelope"] = {"type": "object", **mqtt["envelope"]}
    files = {}

    def ref_schema(s):
        if "$ref" not in s:
            return s
        ref = s["$ref"]
        if ref.startswith("#/components/"):
            return resolve(bundle, s)
        name = ref.rsplit("/", 1)[-1]
        if name in schemas:
            return schemas[name]
        raise ValueError(ref)

    def typ(s):
        if "$ref" in s:
            name = s["$ref"].rsplit("/", 1)[-1]
            if name in schemas and ("properties" in schemas[name] or name in domain["$defs"] and "enum" in schemas[name]):
                return name
            return typ(ref_schema(s))
        t = s.get("type", "object")
        if isinstance(t, list):
            t = next(t for t in t if t != "null")
        if t == "array":
            return "List<" + typ(s["items"]) + ">"
        if t == "string" and s.get("format") == "date-time":
            return "Instant"
        return {"string": "String", "integer": "Long", "number": "BigDecimal", "boolean": "Boolean", "object": "JsonNode"}[t]

    def annotations(raw, required=False):
        s = ref_schema(raw)
        a = ["@Valid"]
        if required and "null" not in s.get("type", []):
            a.append("@NotNull")
        if "minLength" in s or "maxLength" in s:
            a.append(f'@Size(min={s.get("minLength", 0)}, max={s.get("maxLength", 2147483647)})')
        for key, annotation in [("minimum", "DecimalMin"), ("maximum", "DecimalMax"), ("exclusiveMinimum", "DecimalMin")]:
            if key in s:
                extra = ", inclusive=false" if key == "exclusiveMinimum" else ""
                a.append(f'@{annotation}(value="{s[key]}"{extra})')
        if "enum" in s and typ(raw) == "String":
            a.append('@Pattern(regexp="' + "|".join(s["enum"]) + '")')
        return " ".join(a)

    imports = "import com.fasterxml.jackson.annotation.JsonProperty;\nimport com.fasterxml.jackson.databind.JsonNode;\nimport jakarta.validation.Valid;\nimport jakarta.validation.constraints.*;\nimport java.math.BigDecimal;\nimport java.time.Instant;\nimport java.util.List;\n"
    for name, schema in schemas.items():
        if "properties" in schema:
            fields = [f'    @JsonProperty("{field}") {annotations(s, field in schema.get("required", []))} {typ(s)} {camel(field)}' for field, s in schema["properties"].items()]
            code = imports + f"public record {name}(\n" + ",\n".join(fields) + "\n) {}\n"
        elif name in domain["$defs"] and "enum" in schema:
            code = f'public enum {name} {{ ' + ", ".join(schema["enum"]) + " }\n"
        else:
            continue
        files[OUT / "model" / f"{name}.java"] = "// GENERATED. DO NOT EDIT.\npackage com.cloudwing.server.generated.model;\n" + code

    groups = {}
    for path, method, op in operations(bundle):
        group = "".join(w.title() for w in path.split("/")[1].split("-")) + "Api"
        if op["operationId"] == "cancelOrder":
            group = "OrderCancellationApi"
        if op["operationId"] == "getMissionTrack":
            group = "MissionTrackApi"
        params = []
        for raw in op.get("parameters", []):
            p = resolve(bundle, raw)
            ann = {"path": "PathVariable", "query": "RequestParam", "header": "RequestHeader"}[p["in"]]
            default = resolve(bundle, p["schema"]).get("default")
            extras = ", required=" + str(p.get("required", False)).lower() if ann != "PathVariable" else ""
            if default is not None:
                extras += ', defaultValue="' + str(default) + '"'
            params.append(f'@{ann}(value="{p["name"]}"{extras}) {annotations(p["schema"], p.get("required", False))} {typ(p["schema"])} {camel(p["name"])}')
        if "requestBody" in op:
            s = op["requestBody"]["content"]["application/json"]["schema"]
            params.append(f"@RequestBody @Valid {typ(s)} body")
        response = next(resolve(bundle, r) for c, r in op["responses"].items() if c.startswith("2"))
        response_type = typ(response["content"]["application/json"]["schema"])
        groups.setdefault(group, []).append(f'    @{method.title()}Mapping(value="/api/v1{path}", produces="application/json")\n    ResponseEntity<{response_type}> {op["operationId"]}(' + ", ".join(params) + ");\n")
    for name, methods in groups.items():
        files[OUT / "api" / f"{name}.java"] = "// GENERATED. DO NOT EDIT.\npackage com.cloudwing.server.generated.api;\n" + imports + "import com.cloudwing.server.generated.model.*;\nimport org.springframework.http.ResponseEntity;\nimport org.springframework.web.bind.annotation.*;\npublic interface " + name + " {\n" + "\n".join(methods) + "}\n"

    machine_lines = []
    for name, machine in states["machines"].items():
        edges = ", ".join('"' + a + ":" + b + '"' for a, b in machine["transitions"])
        terminals = ", ".join('"' + a + '"' for a in machine["terminal"])
        machine_lines.append(f'        EDGES.put("{name}", Set.of({edges}));\n        TERMINALS.put("{name}", Set.of({terminals}));')
    files[OUT / "state/StateMachines.java"] = '''// GENERATED. DO NOT EDIT.
package com.cloudwing.server.generated.state;
import java.util.*;
public final class StateMachines {
    private static final Map<String, Set<String>> EDGES = new HashMap<>();
    private static final Map<String, Set<String>> TERMINALS = new HashMap<>();
    static {
''' + "\n".join(machine_lines) + '''
    }
    private StateMachines() {}
    public static boolean allows(String machine, String from, String to) {
        return EDGES.get(machine).contains(from + ":" + to);
    }
    public static boolean terminal(String machine, String state) {
        return TERMINALS.get(machine).contains(state);
    }
    public static boolean reachable(String machine, String from, String to) {
        Set<String> seen = new HashSet<>();
        Deque<String> queue = new ArrayDeque<>(); queue.add(from);
        while (!queue.isEmpty()) {
            String state = queue.remove();
            if (!seen.add(state)) continue;
            for (String edge : EDGES.get(machine)) {
                String[] pair = edge.split(":");
                if (pair[0].equals(state)) {
                    if (pair[1].equals(to)) return true;
                    queue.add(pair[1]);
                }
            }
        }
        return false;
    }
}
'''
    files[RES / "api.json"] = json.dumps(bundle, ensure_ascii=True, indent=2) + "\n"
    for relative in ["schemas/domain.json", "messages/mqtt.json", "state-machines.json"]:
        files[RES / Path(relative).name] = (ROOT / "contracts" / relative).read_text(encoding="utf-8")
    return files


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    files = generate()
    for path, expected in files.items():
        if args.check:
            if not path.exists() or path.read_text(encoding="utf-8") != expected:
                raise SystemExit(f"generated drift: {path}")
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(expected, encoding="utf-8", newline="\n")
    print(f"[PASS] Java contracts {'verified' if args.check else 'generated'}: {len(files)} files")


if __name__ == "__main__":
    main()
