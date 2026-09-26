"""Commit the delivery claim before touching the actuator abstraction."""

from __future__ import annotations

import uuid

from cloudwing_agent.contract_model import parse_utc
from cloudwing_agent.flight.controller import FlightController
from cloudwing_agent.flight.models import OperationResult, OperationStatus, utc_now
from cloudwing_agent.generated.domain_models import MissionStatus, VisionStatusPayload
from cloudwing_agent.mission.state_machine import AgentError
from cloudwing_agent.storage import LocalEventStore


class DeliveryService:
    def __init__(self, store: LocalEventStore, flight: FlightController) -> None:
        self.store = store
        self.flight = flight

    def release(
        self,
        mission_id: str,
        vision: VisionStatusPayload,
        *,
        is_simulated: bool,
    ) -> OperationResult:
        snapshot = self.store.mission(mission_id)
        if self.store.delivery_attempt(mission_id) is not None:
            raise AgentError("DUPLICATE_PAYLOAD_RELEASE", "durable delivery attempt exists")
        if self.store.active_mission_id() != mission_id:
            raise AgentError("DELIVERY_MISSION_MISMATCH", "request is not the current mission")
        if self.store.reconciliation_required(mission_id):
            raise AgentError("RECONCILIATION_REQUIRED", "mission cannot automatically resume")
        if snapshot.status != MissionStatus.HOVER:
            raise AgentError("DELIVERY_NOT_HOVERING", "delivery requires HOVER")
        if not is_simulated:
            raise AgentError("SIMULATION_REQUIRED", "this delivery workflow is simulation-only")
        if vision.target_april_tag_id != snapshot.target_april_tag_id:
            raise AgentError("VISION_TARGET_MISMATCH", "vision target differs from mission")
        if vision.detected_april_tag_id != snapshot.target_april_tag_id:
            raise AgentError("VISION_TAG_MISMATCH", "detected tag differs from mission")
        if not vision.is_target_detected:
            raise AgentError("VISION_TARGET_NOT_DETECTED", "target is not detected")
        if not vision.is_aligned:
            raise AgentError("VISION_NOT_ALIGNED", "target is not aligned")
        now = parse_utc(utc_now())
        if parse_utc(vision.valid_until) <= now or parse_utc(vision.captured_at) > now:
            raise AgentError("VISION_EXPIRED", "vision is expired or captured in the future")
        key = self.store.reserve_delivery(mission_id, snapshot.version)
        try:
            result = self.flight.release_payload(mission_id=mission_id, idempotency_key=key)
        except Exception as exc:
            result = OperationResult(
                request_id=str(uuid.uuid4()),
                action="release_payload",
                status=OperationStatus.FAILED,
                error_code="DELIVERY_RESULT_UNKNOWN",
                message=str(exc),
                sent_at=None,
                acknowledged_at=None,
                completed_at=None,
                raw_result={"mechanical_result": "UNKNOWN", "is_simulated": True},
            )
        self.store.save_delivery_result(mission_id, result)
        if result.status == OperationStatus.SUCCESS:
            self.store.transition(mission_id, MissionStatus.DROP)
            self.store.transition(mission_id, MissionStatus.DELIVERED)
        else:
            self.store.require_reconciliation(mission_id, "DELIVERY_RESULT_UNKNOWN")
            self.store.transition(
                mission_id, MissionStatus.FAILED, reason="DELIVERY_RESULT_UNKNOWN"
            )
        return result
