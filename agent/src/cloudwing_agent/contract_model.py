"""Validation for the generated contract subset; no duplicate payload field definitions."""

from __future__ import annotations

import math
from dataclasses import asdict
from datetime import datetime, timedelta
from typing import Any, ClassVar, TypeVar

T = TypeVar("T", bound="ContractModel")


class ContractValidationError(ValueError):
    error_code = "INVALID_MESSAGE"


def parse_utc(value: str) -> datetime:
    try:
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except (ValueError, TypeError) as exc:
        raise ContractValidationError("invalid ISO 8601 timestamp") from exc
    if parsed.tzinfo is None or parsed.utcoffset() != timedelta(0):
        raise ContractValidationError("timestamp must use UTC with an explicit offset")
    return parsed


def validate_value(value: Any, schema: dict[str, Any], path: str) -> None:
    from .generated.domain_models import SCHEMAS

    if "$ref" in schema:
        validate_value(value, SCHEMAS[schema["$ref"].rsplit("/", 1)[-1]], path)
        return
    declared = schema.get("type")
    types = declared if isinstance(declared, list) else [declared]
    checks = {
        "null": value is None,
        "string": isinstance(value, str),
        "integer": isinstance(value, int) and not isinstance(value, bool),
        "number": isinstance(value, (int, float)) and not isinstance(value, bool),
        "boolean": isinstance(value, bool),
        "object": isinstance(value, dict),
        "array": isinstance(value, list),
    }
    if declared is not None and not any(checks.get(t, False) for t in types if isinstance(t, str)):
        raise ContractValidationError(f"{path}: expected {declared}")
    if value is None:
        return
    if "enum" in schema and value not in schema["enum"]:
        raise ContractValidationError(f"{path}: value is not in the contract enum")
    if isinstance(value, str):
        if schema.get("format") == "date-time":
            parse_utc(value)
        if len(value) < schema.get("minLength", 0):
            raise ContractValidationError(f"{path}: string is too short")
    if isinstance(value, (int, float)) and not isinstance(value, bool):
        if not math.isfinite(value):
            raise ContractValidationError(f"{path}: number must be finite")
        if "minimum" in schema and value < schema["minimum"]:
            raise ContractValidationError(f"{path}: below minimum")
        if "maximum" in schema and value > schema["maximum"]:
            raise ContractValidationError(f"{path}: above maximum")
    if isinstance(value, dict) and "properties" in schema:
        missing = set(schema.get("required", [])) - value.keys()
        if missing:
            raise ContractValidationError(f"{path}: missing fields {sorted(missing)}")
        properties = schema["properties"]
        if schema.get("additionalProperties") is False and value.keys() - properties.keys():
            raise ContractValidationError(f"{path}: unexpected fields")
        for name, field_value in value.items():
            if name in properties:
                validate_value(field_value, properties[name], f"{path}.{name}")


class ContractModel:
    schema_name: ClassVar[str]

    def __post_init__(self) -> None:
        from .generated.domain_models import SCHEMAS

        validate_value(self.to_dict(), SCHEMAS[self.schema_name], self.schema_name)

    def to_dict(self) -> dict[str, Any]:
        return {key: value for key, value in asdict(self).items() if value is not None}  # type: ignore[call-overload]

    @classmethod
    def from_dict(cls: type[T], data: dict[str, Any]) -> T:
        from .generated import domain_models

        schema = domain_models.SCHEMAS[cls.schema_name]
        validate_value(data, schema, cls.schema_name)
        if data.keys() - schema["properties"].keys():
            raise ContractValidationError(f"{cls.schema_name}: unsupported extension fields")
        values = dict(data)
        for name, field_schema in schema["properties"].items():
            if name in values and "$ref" in field_schema:
                enum_type = getattr(domain_models, field_schema["$ref"].rsplit("/", 1)[-1])
                values[name] = enum_type(values[name])
        try:
            return cls(**values)
        except TypeError as exc:
            raise ContractValidationError(str(exc)) from exc
