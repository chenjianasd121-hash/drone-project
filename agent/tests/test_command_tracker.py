from __future__ import annotations

import pytest

from cloudwing_agent.flight.command_tracker import CommandAlreadyPendingError, CommandTracker


class AckMessage:
    command = 400
    result = 0
    progress = 80
    result_param2 = 0
    target_system = 191
    target_component = 190

    def __init__(self, source_system: int = 1, source_component: int = 1) -> None:
        self._source_system = source_system
        self._source_component = source_component

    def get_srcSystem(self) -> int:
        return self._source_system

    def get_srcComponent(self) -> int:
        return self._source_component


def test_command_tracker_resolves_ack() -> None:
    tracker = CommandTracker()
    tracker.begin(400, 1, 1)
    message = AckMessage()
    assert tracker.resolve(message)
    ack = tracker.wait(400, 1, 1, 0.01)
    assert ack is not None
    assert ack.command_id == 400
    assert ack.source_system == 1
    assert ack.source_component == 1
    assert ack.progress == 80
    assert ack.target_system == 191
    assert ack.target_component == 190


def test_command_tracker_times_out() -> None:
    tracker = CommandTracker()
    tracker.begin(22, 1, 1)
    assert tracker.wait(22, 1, 1, 0.01) is None


def test_command_tracker_rejects_ambiguous_duplicate() -> None:
    tracker = CommandTracker()
    tracker.begin(22, 1, 1)
    with pytest.raises(CommandAlreadyPendingError):
        tracker.begin(22, 1, 1)


def test_command_tracker_ignores_same_command_from_wrong_source() -> None:
    tracker = CommandTracker()
    tracker.begin(400, 1, 1)
    assert not tracker.resolve(AckMessage(source_system=2, source_component=1))
    assert not tracker.resolve(AckMessage(source_system=1, source_component=2))
    assert tracker.resolve(AckMessage(source_system=1, source_component=1))
    assert tracker.wait(400, 1, 1, 0.01) is not None


def test_command_tracker_allows_same_command_for_different_sources() -> None:
    tracker = CommandTracker()
    tracker.begin(400, 1, 1)
    tracker.begin(400, 2, 1)
    assert tracker.resolve(AckMessage(source_system=2, source_component=1))
    assert tracker.wait(400, 2, 1, 0.01) is not None
    assert tracker.wait(400, 1, 1, 0.01) is None
