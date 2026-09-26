#!/usr/bin/env python3
"""Export an offline OpenAPI bundle and its Chinese reference from source contracts."""

from __future__ import annotations

import argparse
import hashlib
import json
import re
from pathlib import Path
from urllib.parse import unquote

ROOT = Path(__file__).resolve().parents[1]
CONTRACTS = ROOT / "contracts"
SOURCE = CONTRACTS / "openapi" / "cloudwing-api.json"
BUNDLE = SOURCE.parent / "generated" / "cloudwing-apifox.json"
DOCUMENT = ROOT / "docs" / "接口文档-v0.1.md"
METHODS = {"get", "post", "put", "patch", "delete"}


def read_json(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def pointer(document: dict, fragment: str):
    if not fragment:
        return document
    if not fragment.startswith("/"):
        raise ValueError(f"unsupported JSON pointer: {fragment}")
    value = document
    for token in fragment[1:].split("/"):
        token = unquote(token).replace("~1", "/").replace("~0", "~")
        value = value[int(token)] if isinstance(value, list) else value[token]
    return value


def build_bundle(source: Path = SOURCE, contracts: Path = CONTRACTS) -> dict:
    source, contracts = source.resolve(), contracts.resolve()
    documents = {source: read_json(source)}
    schemas: dict = {}
    names: dict = {}

    def lift(path: Path, fragment: str) -> str:
        key = (path, fragment)
        if key in names:
            return names[key]
        tokens = fragment.strip("/").split("/")
        name = (
            tokens[-1]
            if len(tokens) == 2 and tokens[0] == "$defs"
            else re.sub(r"[^a-zA-Z0-9_]", "_", path.stem + "_" + fragment.lstrip("/"))
        )
        if name in names.values():
            raise ValueError(f"schema name collision: {name}")
        names[key] = name
        schemas[name] = {}
        documents.setdefault(path, read_json(path))
        schemas[name] = visit(pointer(documents[path], fragment), path)
        return name

    def visit(value, base: Path):
        if isinstance(value, list):
            return [visit(item, base) for item in value]
        if not isinstance(value, dict):
            return value
        result = {}
        for key, child in value.items():
            if key != "$ref":
                result[key] = visit(child, base)
                continue
            path_part, _, fragment = child.partition("#")
            if ":" in path_part or path_part.startswith("//"):
                raise ValueError("contract export must not fetch network references")
            if not path_part and base == source:
                pointer(documents[source], fragment)
                result[key] = child
                continue
            target = (base.parent / path_part).resolve() if path_part else base
            if not target.is_relative_to(contracts):
                raise ValueError("reference escapes contracts directory")
            result[key] = "#/components/schemas/" + lift(target, fragment)
        return result

    bundle = visit(documents[source], source)
    components = bundle.setdefault("components", {}).setdefault("schemas", {})
    if set(components) & set(schemas):
        raise ValueError("generated schema name collision")
    components.update(schemas)
    bundle["x-generated-from"] = "contracts/openapi/cloudwing-api.json (DO NOT EDIT)"
    bundle["x-source-sha256"] = {
        path.relative_to(contracts).as_posix(): hashlib.sha256(
            json.dumps(doc, ensure_ascii=True, sort_keys=True, separators=(",", ":")).encode()
        ).hexdigest()
        for path, doc in sorted(documents.items())
    }
    validate_bundle(bundle)
    return bundle


def resolve(bundle: dict, node: dict) -> dict:
    seen = set()
    while "$ref" in node:
        reference = node["$ref"]
        if reference in seen:
            raise ValueError("cyclic alias reference")
        seen.add(reference)
        node = {**pointer(bundle, reference[1:]), **{k: v for k, v in node.items() if k != "$ref"}}
    return node


def validate_bundle(bundle: dict) -> None:
    def walk(value):
        if isinstance(value, list):
            for item in value:
                walk(item)
        elif isinstance(value, dict):
            if "$ref" in value:
                if not value["$ref"].startswith("#/"):
                    raise ValueError("bundle contains an external reference")
                pointer(bundle, value["$ref"][1:])
            for child in value.values():
                walk(child)

    walk(bundle)
    ids = set()
    for path, method, operation in operations(bundle):
        identity = operation["operationId"]
        if identity in ids:
            raise ValueError(f"duplicate operationId: {identity}")
        ids.add(identity)
        params = [resolve(bundle, p) for p in operation.get("parameters", [])]
        declared = {p["name"] for p in params if p["in"] == "path" and p.get("required") is True}
        if declared != set(re.findall(r"\{([^}]+)\}", path)):
            raise ValueError(f"path parameters differ: {path}")
        if "x-roles" not in operation:
            raise ValueError(f"missing role contract: {identity}")
        if method == "get" and "requestBody" in operation:
            raise ValueError("GET must not have a request body")
        if (
            method == "post"
            and path
            not in (
                "/auth/login",
                "/auth/register",
                "/auth/password-reset/verify",
                "/auth/password-reset",
            )
            and not any(p["name"] == "Idempotency-Key" and p.get("required") for p in params)
        ):
            raise ValueError(f"missing idempotency key: {identity}")


def operations(bundle: dict):
    for path, item in bundle["paths"].items():
        for method, op in item.items():
            if method in METHODS:
                yield path, method, op


def cell(value) -> str:
    return str(value).replace("|", "\\|").replace("\n", " ")


def type_text(bundle: dict, schema: dict) -> str:
    value = resolve(bundle, schema)
    kind = value.get("type", "object")
    return "/".join(kind) if isinstance(kind, list) else str(kind)


def constraints(bundle: dict, schema: dict) -> str:
    value = resolve(bundle, schema)
    keys = (
        "format",
        "enum",
        "default",
        "minimum",
        "exclusiveMinimum",
        "maximum",
        "minLength",
        "maxLength",
    )
    return (
        "; ".join(f"{k}={json.dumps(value[k], ensure_ascii=False)}" for k in keys if k in value)
        or "-"
    )


def example(bundle: dict, schema: dict, field: str = "", depth: int = 0):
    value = resolve(bundle, schema)
    if depth > 12:
        raise ValueError("example recursion exceeds supported contract depth")
    if "example" in value:
        return value["example"]
    if "default" in value:
        return value["default"]
    if "enum" in value:
        return value["enum"][0]
    kind = value.get("type", "object")
    if isinstance(kind, list):
        if "null" in kind:
            return None
        kind = kind[0]
    if kind == "object":
        return {k: example(bundle, s, k, depth + 1) for k, s in value.get("properties", {}).items()}
    if kind == "array":
        return [example(bundle, value["items"], depth=depth + 1)] if field == "roles" else []
    if kind == "boolean":
        return False
    if kind in {"number", "integer"}:
        if field in {"latitude_deg", "target_latitude_deg"}:
            return 30.1
        if field in {"longitude_deg", "target_longitude_deg"}:
            return 120.2
        if field == "page_size":
            return 20
        return value.get("minimum", value.get("exclusiveMinimum", 0) + 1)
    if value.get("format") == "date-time":
        return "2026-09-06T00:15:00.000Z" if field == "expires_at" else "2026-09-06T00:00:00.000Z"
    names = {
        "agent_id": "MANUAL-AGENT-1",
        "drone_id": "MANUAL-DRONE-1",
        "config_version": "mqtt-local-v1",
        "username": "demo_user",
        "password": "LOCAL_PRESET_PASSWORD",
        "access_token": "TOKEN_FROM_LOGIN",
        "recipient_phone": "13800000000",
        "recipient_name": "模拟收件人",
        "reason": "Apifox 模拟联调",
        "package_name": "模拟包裹",
    }
    return names.get(field, "demo-" + field if field.endswith("_id") else "示例值")


def render_document(bundle: dict) -> str:
    lines = [
        "# 云翼乡递接口文档 V0.1",
        "",
        "> 自动生成自 OpenAPI 和共享 Schema；禁止手改。生成命令：`python -B scripts/export_api.py`。",
        "> 状态：" + bundle.get("x-backend-implementation", {}).get("stage", "后端实施前设计契约") + "。",
        "",
        "## 1. 使用与同步",
        "",
        "- 源：`contracts/openapi/cloudwing-api.json`；共享字段：`contracts/schemas/domain.json`；HTTP 专用外壳：`contracts/schemas/http.json`。",
        "- Apifox 选择导入 OpenAPI 文件，使用 `contracts/openapi/generated/cloudwing-apifox.json`；所有引用已合并，无需联网解析本地相对路径。",
        "- 项目环境 base_url 在后端启动后填写，例如 `http://127.0.0.1:8080`（示例端口，尚未分配）；OpenAPI 基础路径已含 `/api/v1`，不要叠加两次。",
        "- 本地 Token 使用 Apifox 私有环境变量 `access_token`，请求头 `Authorization: Bearer {{access_token}}`；不上传数据库凭证。",
        "- 预置账号首版无注册。先登录，再查询可用站点/节点，创建订单，换运营账号确认/分配/开始，再查询命令和事件。",
        "- 修改先改源契约，再导出、检查、重新导入。Apifox 中临时调试的变更须回到源文件，不维护第二套字段。",
        "",
        "## 2. 统一语义",
        "",
        "- REST 资源优先；POST confirm/cancel/start/abort 是既有受控业务操作，不允许 GET 修改状态或任意 PATCH Mission.status。",
        "- 成功返回对象，不套 Result；失败统一 ErrorResponse 与正确 HTTP 状态码。202 是命令持久化受理，不是起飞/投件成功。",
        "- JSON snake_case、UTC时间、WGS84坐标；写请求携带 Idempotency-Key，状态操作携带最新 expected_version。",
        "- 分页 page_no=1、page_size=20，最大100；items/total 等字段以具体 Page Schema 为准；所有排序按白名单并加主键稳定排序。",
        "- USER仅本人订单和关联任务；越权对象统一404。角色范围与每个接口的 x-roles 一致，不能仅依赖前端隐藏按钮。",
        "- 相同幂等键和请求返回原HTTP响应，查询命令资源获取最新结果。超时先查询，不换键盲目重发。",
        "- 401未认证、403权限不足、404对象不可见、409状态/版本/幂等冲突、429限流、500内部错误；不泄漏密码、Token和堆栈。",
        "",
        "## 3. 本轮兼容修订",
        "",
        "- 原列表裸数组改为有元数据的分页对象；事件/轨迹仍为有界数组。",
        "- OrderSummary补充version；start/abort的202响应改为CommandSummary，并新增命令查询。",
        "- 新建站点/节点不再由客户端指定主键；新增普通用户可查询的启用站点/节点及当前用户接口。",
        "- 实施新增：MissionCreateRequest必须传expected_order_version；设备摘要补充is_online、is_busy、is_reconciliation_required、can_assign和Agent配置版本。",
        "- 旧前端Mock/Apifox需要重新导入；未改变Agent MQTT字段/MissionSummary/状态机。兼容说明见contracts/database/compatibility.json。",
        "- 取消支持CREATED/CONFIRMED，以及尚未受理start的ASSIGNED任务；start受理后为避免在途起飞竞争，取消返回409，运营使用abort并等待Agent事实。",
        "",
        "## 4. 接口目录",
        "",
        "| 方法 | 路径 | 用途 | 角色 | 实现 |",
        "|---|---|---|---|---|",
    ]
    for path, method, op in operations(bundle):
        implemented = op["operationId"] in bundle.get("x-backend-implementation", {}).get("implemented_operations", [])
        lines.append(
            f"| {method.upper()} | `/api/v1{path}` | {cell(op['summary'])} | {'/'.join(op['x-roles']) or '匿名'} | {'已编码，验收见指南' if implemented else '未实现'} |"
        )
    lines += ["", "## 5. 接口详情", ""]
    for path, method, op in operations(bundle):
        lines += [
            f"### {op['operationId']}：{op['summary']}",
            "",
            f"`{method.upper()} /api/v1{path}`",
            "",
            op.get("description", ""),
            "",
        ]
        if op.get("parameters"):
            lines += ["| 参数 | 位置 | 必填 | 类型 | 约束 |", "|---|---|---|---|---|"]
            for item in op["parameters"]:
                p = resolve(bundle, item)
                lines.append(
                    f"| `{p['name']}` | {p['in']} | {'是' if p.get('required') else '否'} | {type_text(bundle, p['schema'])} | {cell(constraints(bundle, p['schema']))} |"
                )
            lines.append("")
        if op.get("requestBody"):
            schema = op["requestBody"]["content"]["application/json"]["schema"]
            lines += [
                "请求示例（仅结构说明；ID、版本和凭证需替换为实际值）：",
                "",
                "```json",
                json.dumps(example(bundle, schema), ensure_ascii=False, indent=2),
                "```",
                "",
            ]
        lines += ["| HTTP | 含义 | 响应模型 |", "|---|---|---|"]
        for code, node in op["responses"].items():
            res = resolve(bundle, node)
            schema = res.get("content", {}).get("application/json", {}).get("schema", {})
            lines.append(
                f"| {code} | {cell(res['description'])} | `{schema.get('$ref', '').rsplit('/', 1)[-1] or '无'}` |"
            )
        lines.append("")
        success = next(
            (resolve(bundle, res) for code, res in op["responses"].items() if code.startswith("2")),
            {},
        )
        if "content" in success:
            sample = example(bundle, success["content"]["application/json"]["schema"])
            if op["operationId"] == "createMission":
                sample["status"] = "ASSIGNED"
            if op["operationId"] == "abortMission":
                sample["command_type"] = "MISSION_ABORT"
            lines += [
                "成功响应结构示例（不是实际执行结果）：",
                "",
                "```json",
                json.dumps(sample, ensure_ascii=False, indent=2),
                "```",
                "",
            ]
    lines += [
        "## 6. 模型字段",
        "",
        "下列字段直接从源Schema生成。可空与可省略不同；必填以 required 为准。",
        "",
    ]
    for name, node in bundle["components"]["schemas"].items():
        schema = resolve(bundle, node)
        if "properties" not in schema:
            continue
        lines += [f"### {name}", "", "| 字段 | 类型 | 必填 | 约束/说明 |", "|---|---|---|---|"]
        for field, spec in schema["properties"].items():
            detail = resolve(bundle, spec)
            lines.append(
                f"| `{field}` | {type_text(bundle, spec)} | {'是' if field in schema.get('required', []) else '否'} | {cell(constraints(bundle, spec) + ' ' + detail.get('description', ''))} |"
            )
        lines.append("")
    lines += [
        "## 7. 后端实现后的 Apifox 配送联调顺序",
        "",
        "1. 用USER预置账号登录，保存本地access_token；GET /auth/me核对身份。",
        "2. GET /stations、/nodes获取启用资源；POST /orders（新幂等键）创建订单，保存order_id和version。",
        "3. 换OPERATOR登录；POST /orders/{order_id}/confirm，expected_version来自刚查询的订单。",
        "4. GET /drones、/agents选择已登记且心跳有效的模拟绑定；POST /missions创建ASSIGNED任务，保存mission_id和version。",
        "5. POST /missions/{mission_id}/start，保存202中的command_id。此时只受理，不以202宣称配送成功。",
        "6. GET /commands/{command_id}、/missions/{mission_id}/events和任务快照；确认模拟DELIVERED、RETURN_HOME、COMPLETED和最终订单结果。",
        "7. 原样重复写请求验证幂等，USER尝试运营接口验证403；版本冲突后先重查，不修改历史记录绕过安全控制。",
        "",
        "## 8. 当前未定义/未实现的范围",
        "",
        "本文件覆盖当前最小后端闭环接口，不宣称全部P0 CRUD齐全。账号维护、主数据编辑/停用、订单收件详情、审计查询等在各模块开工前补充源契约；不得据需求直接写未登记接口。",
        "没有自主注册、任意任务状态更新或公开DROP。媒体接口为保留设计，真实视频、WebSocket运行服务和DUP Mini实机不属于本次文档交付。",
        "契约结构/漂移检查不替代Java编译、MySQL/Flyway集成或Apifox实际导入与联调。",
        "",
    ]
    return "\n".join(lines)


def export(check: bool = False) -> None:
    bundle = build_bundle()
    outputs = {
        BUNDLE: json.dumps(bundle, ensure_ascii=False, indent=2) + "\n",
        DOCUMENT: render_document(bundle),
    }
    for path, expected in outputs.items():
        if check:
            if not path.is_file() or path.read_text(encoding="utf-8") != expected:
                raise ValueError(f"generated API artifact is stale: {path.relative_to(ROOT)}")
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(expected, encoding="utf-8", newline="\n")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    try:
        export(args.check)
    except (ValueError, KeyError, OSError) as exc:
        print(f"[FAIL] {exc}")
        return 1
    print(
        "[PASS] API bundle and Chinese reference are " + ("current" if args.check else "generated")
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
