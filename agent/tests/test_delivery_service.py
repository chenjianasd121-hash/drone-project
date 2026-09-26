from __future__ import annotations

from dataclasses import replace
from pathlib import Path
from unittest.mock import patch

import pytest

from cloudwing_agent.delivery import DeliveryService
from cloudwing_agent.flight import OperationStatus, SimulatedFlightController, SimulatedOutcome
from cloudwing_agent.generated.domain_models import MissionStatus
from cloudwing_agent.mission.state_machine import AgentError
from cloudwing_agent.simulator.agent_scenarios import (
    mission_command,
    reach_hover,
    simulation_config,
)
from cloudwing_agent.simulator.vision import aligned_vision
from cloudwing_agent.storage import LocalEventStore


@pytest.fixture
def delivery(tmp_path: Path):
    config = simulation_config(tmp_path / "delivery.sqlite3")
    store = LocalEventStore(
        config.event_store_file(), agent_id=config.agent_id, drone_id=config.drone_id
    )
    flight = SimulatedFlightController(allow_actuation=True)
    flight.connect()
    snapshot = reach_hover(store, mission_command(config))
    try:
        yield DeliveryService(store, flight), snapshot, aligned_vision(snapshot)
    finally:
        flight.disconnect()
        store.close()


@pytest.mark.parametrize(
    ("changes", "expected"),
    [
        ({"target_april_tag_id": 99}, "VISION_TARGET_MISMATCH"),
        ({"detected_april_tag_id": 99}, "VISION_TAG_MISMATCH"),
        ({"detected_april_tag_id": None}, "VISION_TAG_MISMATCH"),
        ({"is_target_detected": False}, "VISION_TARGET_NOT_DETECTED"),
        ({"is_aligned": False}, "VISION_NOT_ALIGNED"),
        ({"valid_until": "2000-01-01T00:00:00Z"}, "VISION_EXPIRED"),
        ({"captured_at": "2099-01-01T00:00:00Z"}, "VISION_EXPIRED"),
    ],
)
def test_delivery_vision_guards_never_call_flight(delivery, changes, expected) -> None:
    service, snapshot, vision = delivery
    with patch.object(service.flight, "release_payload") as release:
        with pytest.raises(AgentError) as error:
            service.release(snapshot.mission_id, replace(vision, **changes), is_simulated=True)
        assert error.value.error_code == expected
        release.assert_not_called()
    assert service.store.delivery_attempt(snapshot.mission_id) is None


def test_delivery_requires_hover_and_current_mission(delivery) -> None:
    service, snapshot, vision = delivery
    with pytest.raises(AgentError) as error:
        service.release("wrong-mission", vision, is_simulated=True)
    assert error.value.error_code == "MISSION_NOT_FOUND"
    service.store.transition(snapshot.mission_id, MissionStatus.VISION_ALIGN)
    with pytest.raises(AgentError) as error:
        service.release(snapshot.mission_id, vision, is_simulated=True)
    assert error.value.error_code == "DELIVERY_NOT_HOVERING"
    assert service.flight.payload_release_count == 0


def test_delivery_requires_simulation_and_no_reconciliation(delivery) -> None:
    service, snapshot, vision = delivery
    with pytest.raises(AgentError) as error:
        service.release(snapshot.mission_id, vision, is_simulated=False)
    assert error.value.error_code == "SIMULATION_REQUIRED"
    service.store.require_reconciliation(snapshot.mission_id, "test")
    with pytest.raises(AgentError) as error:
        service.release(snapshot.mission_id, vision, is_simulated=True)
    assert error.value.error_code == "RECONCILIATION_REQUIRED"


def test_claim_is_committed_before_release_and_result_is_preserved(delivery) -> None:
    service, snapshot, vision = delivery
    original = service.flight.release_payload

    def inspect_commit(**kwargs):
        separate = LocalEventStore(
            service.store.path, agent_id=service.store.agent_id, drone_id=service.store.drone_id
        )
        try:
            assert separate.delivery_attempt(snapshot.mission_id)["outcome"] == "UNKNOWN"
        finally:
            separate.close()
        return original(**kwargs)

    with patch.object(service.flight, "release_payload", side_effect=inspect_commit) as release:
        result = service.release(snapshot.mission_id, vision, is_simulated=True)
        with pytest.raises(AgentError, match="durable"):
            service.release(snapshot.mission_id, vision, is_simulated=True)
        assert release.call_count == 1
    assert service.store.delivery_attempt(snapshot.mission_id)["result"] == result.to_dict()
    assert service.store.mission(snapshot.mission_id).status == MissionStatus.DELIVERED


@pytest.mark.parametrize(
    "status",
    [
        OperationStatus.IN_PROGRESS,
        OperationStatus.FAILED,
        OperationStatus.REJECTED,
        OperationStatus.TIMED_OUT,
        OperationStatus.SAFETY_BLOCKED,
    ],
)
def test_incomplete_delivery_is_unknown_and_never_retried(delivery, status) -> None:
    service, snapshot, vision = delivery
    service.flight.queue_outcomes("release_payload", [SimulatedOutcome.FAILED])
    result = replace(
        service.flight.release_payload(mission_id="OTHER"),
        status=status,
        raw_result={"release": {"status": "IN_PROGRESS"}, "reset_sent": False},
    )
    with patch.object(service.flight, "release_payload", return_value=result) as release:
        service.release(snapshot.mission_id, vision, is_simulated=True)
        with pytest.raises(AgentError):
            service.release(snapshot.mission_id, vision, is_simulated=True)
        assert release.call_count == 1
    assert service.store.delivery_attempt(snapshot.mission_id)["outcome"] == "UNKNOWN"
    assert service.store.reconciliation_required(snapshot.mission_id)
    assert service.store.mission(snapshot.mission_id).status == MissionStatus.FAILED


def test_delivery_exception_keeps_claim_unknown(delivery) -> None:
    service, snapshot, vision = delivery
    with patch.object(service.flight, "release_payload", side_effect=OSError("simulated failure")):
        result = service.release(snapshot.mission_id, vision, is_simulated=True)
    assert result.error_code == "DELIVERY_RESULT_UNKNOWN"
    assert service.store.delivery_attempt(snapshot.mission_id)["outcome"] == "UNKNOWN"
