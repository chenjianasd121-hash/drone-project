#!/usr/bin/env python3
"""Generate contract-valid command JSON only. This tool never opens a MQTT connection."""

from __future__ import annotations

import argparse
import json
import sys
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path

from module_check import configure_local_storage

configure_local_storage()
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "src"))

from cloudwing_agent.config import AgentConfig  # noqa: E402
from cloudwing_agent.generated.domain_models import (  # noqa: E402
    MQTT_SCHEMA_VERSION,
    SCHEMAS,
    MessageEnvelope,
    MissionCommand,
    MissionStatus,
    MissionSummary,
)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--config", required=True, type=Path)
    parser.add_argument(
        "--type",
        choices=SCHEMAS["MissionCommand"]["properties"]["command_type"]["enum"],
        default="STATE_QUERY",
    )
    parser.add_argument("--mission-id")
    parser.add_argument("--expected-version", type=int, default=0)
    parser.add_argument("--valid-seconds", type=int, default=120)
    parser.add_argument("--origin-station-id", default="SIM-STATION-MANUAL")
    parser.add_argument("--origin-latitude", type=float, default=30.099)
    parser.add_argument("--origin-longitude", type=float, default=120.199)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    config = AgentConfig.from_json(args.config)
    config.validate_core()
    now = datetime.now(timezone.utc)
    timestamp = now.isoformat(timespec="milliseconds").replace("+00:00", "Z")
    mission_id = args.mission_id
    if args.type == "MISSION_ABORT" and not mission_id:
        parser.error("MISSION_ABORT requires --mission-id and its current --expected-version")
    mission = None
    if args.type == "MISSION_START":
        mission_id = mission_id or "MANUAL-MISSION-" + str(uuid.uuid4())
        mission = MissionSummary(
            mission_id=mission_id,
            order_id="SIM-ORDER-" + str(uuid.uuid4()),
            agent_id=config.agent_id or "",
            drone_id=config.drone_id or "",
            config_version=config.config_version or "",
            status=MissionStatus.ASSIGNED,
            target_latitude_deg=30.1,
            target_longitude_deg=120.2,
            target_april_tag_id=7,
            version=args.expected_version,
            last_event_sequence=0,
            created_at=timestamp,
            updated_at=timestamp,
        ).to_dict()
    command = MissionCommand(
        command_id=str(uuid.uuid4()),
        command_type=args.type,
        issued_at=timestamp,
        expires_at=(now + timedelta(seconds=args.valid_seconds)).isoformat().replace("+00:00", "Z"),
        expected_mission_version=args.expected_version,
        config_version=config.config_version or "",
        mission=mission,
        reason="explicit local simulation test",
        simulation_origin=(
            {
                "station_id": args.origin_station_id,
                "latitude_deg": args.origin_latitude,
                "longitude_deg": args.origin_longitude,
            }
            if args.type == "MISSION_START"
            else None
        ),
    )
    envelope = MessageEnvelope(
        schema_version=MQTT_SCHEMA_VERSION,
        message_id=str(uuid.uuid4()),
        message_type="MissionCommand",
        occurred_at=timestamp,
        producer="SERVER",
        trace_id=str(uuid.uuid4()),
        agent_id=config.agent_id,
        drone_id=config.drone_id,
        mission_id=mission_id,
        payload=command.to_dict(),
    )
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(
        json.dumps(envelope.to_dict(), ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"JSON only, not published: {args.output.resolve()}")
    print(f"mission_id={mission_id}; command_id={command.command_id}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
