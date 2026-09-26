#!/usr/bin/env python3
"""CloudWing full-system smoke test skeleton.

Contract-only mode is available before application code exists. Live mode fails
closed until the generated server/agent test driver is implemented.
"""

from __future__ import annotations

import argparse
import json
import sys
import urllib.error
import urllib.request
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
SCENARIOS_PATH = ROOT / "quality" / "smoke-scenarios.json"


def load_scenarios() -> dict:
    try:
        with SCENARIOS_PATH.open("r", encoding="utf-8") as handle:
            data = json.load(handle)
    except (OSError, json.JSONDecodeError) as exc:
        raise RuntimeError(f"cannot load smoke scenarios: {exc}") from exc
    required = set(data.get("required_scenarios", []))
    scenarios = data.get("scenarios", {})
    missing = required - set(scenarios)
    if not required or missing:
        raise RuntimeError(f"invalid smoke contract; missing={sorted(missing)}")
    for name, scenario in scenarios.items():
        if not scenario.get("steps"):
            raise RuntimeError(f"smoke scenario has no steps: {name}")
    return data


def check_health(base_url: str) -> None:
    url = base_url.rstrip("/") + "/actuator/health"
    try:
        with urllib.request.urlopen(url, timeout=5) as response:
            if response.status != 200:
                raise RuntimeError(f"health endpoint returned HTTP {response.status}")
    except (urllib.error.URLError, TimeoutError) as exc:
        raise RuntimeError(f"cannot reach {url}: {exc}") from exc


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description="Run CloudWing smoke checks")
    parser.add_argument("--contract-only", action="store_true")
    parser.add_argument("--base-url")
    parser.add_argument("--scenario")
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    try:
        data = load_scenarios()
        if args.contract_only:
            print(f"[GREEN] {len(data['scenarios'])} smoke scenario contracts are valid")
            return 0
        if not args.base_url or not args.scenario:
            print("[FAIL] live smoke requires --base-url and --scenario", file=sys.stderr)
            return 1
        if args.scenario not in data["scenarios"]:
            print(f"[FAIL] unknown smoke scenario: {args.scenario}", file=sys.stderr)
            return 1
        check_health(args.base_url)
        print(
            "[FAIL] health is reachable, but the generated business smoke driver "
            "has not been implemented yet; refusing to report a false green",
            file=sys.stderr,
        )
        return 2
    except RuntimeError as exc:
        print(f"[FAIL] {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
