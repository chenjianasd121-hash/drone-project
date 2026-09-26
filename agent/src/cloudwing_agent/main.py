"""Read-only-by-default Agent flight connection entry point."""

from __future__ import annotations

import argparse
import json
import logging
import time

from .config import AgentConfig
from .flight import FlightController, MavlinkFlightController, SimulatedFlightController


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--config", required=True, help="path to agent JSON configuration")
    parser.add_argument(
        "--controller",
        choices=("mavlink", "simulated"),
        default="mavlink",
        help="select the real protocol adapter or the software-only controller",
    )
    parser.add_argument(
        "--once",
        action="store_true",
        help="connect, print one telemetry snapshot, then disconnect",
    )
    return parser.parse_args()


def main() -> int:
    args = parse_args()
    config = AgentConfig.from_json(args.config)
    logging.basicConfig(
        level=getattr(logging, config.log_level.upper(), logging.INFO),
        format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
    )
    controller: FlightController
    if args.controller == "simulated":
        controller = SimulatedFlightController(
            allow_actuation=config.allow_actuation,
            telemetry_timeout_ms=config.telemetry_timeout_ms,
        )
    else:
        controller = MavlinkFlightController(config)
    result = controller.connect()
    print(json.dumps(result.to_dict(), ensure_ascii=False, indent=2))
    if result.status.value != "SUCCESS":
        return 1
    try:
        if args.once:
            time.sleep(0.3)
            telemetry = controller.get_telemetry().data.to_dict()
            print(json.dumps(telemetry, ensure_ascii=False, indent=2))
            return 0
        while controller.is_connected():
            time.sleep(1)
        print("flight controller heartbeat became stale")
        return 2
    except KeyboardInterrupt:
        return 0
    finally:
        controller.disconnect()


if __name__ == "__main__":
    raise SystemExit(main())
