"""Synthetic contract-valid vision only; never accesses a camera."""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, timedelta, timezone

from cloudwing_agent.generated.domain_models import MissionSummary, VisionStatusPayload


@dataclass(frozen=True, slots=True)
class SimulatedVisionObservation:
    payload: VisionStatusPayload
    is_simulated: bool = field(default=True, init=False)


def observe_target(mission: MissionSummary) -> SimulatedVisionObservation:
    return SimulatedVisionObservation(aligned_vision(mission))


def aligned_vision(mission: MissionSummary) -> VisionStatusPayload:
    now = datetime.now(timezone.utc)
    return VisionStatusPayload(
        captured_at=now.isoformat(timespec="milliseconds").replace("+00:00", "Z"),
        target_april_tag_id=mission.target_april_tag_id,
        detected_april_tag_id=mission.target_april_tag_id,
        is_target_detected=True,
        is_aligned=True,
        valid_until=(now + timedelta(seconds=5)).isoformat().replace("+00:00", "Z"),
        offset_x_m=0.0,
        offset_y_m=0.0,
        yaw_error_deg=0.0,
        confidence=1.0,
    )
