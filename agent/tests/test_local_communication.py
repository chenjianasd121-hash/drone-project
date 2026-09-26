from __future__ import annotations

import uuid
from dataclasses import replace
from pathlib import Path
from unittest.mock import patch

import pytest

from cloudwing_agent.communication import LocalCommunicationClient
from cloudwing_agent.core import AgentCore
from cloudwing_agent.generated.domain_models import CommandStatus, HealthPayload
from cloudwing_agent.simulator.agent_scenarios import (
    RecordingFlightController,
    mission_command,
    simulation_config,
)


def test_disconnected_inbound_is_not_consumed(tmp_path: Path) -> None:
    config = simulation_config(tmp_path / "offline.sqlite3")
    communication = LocalCommunicationClient()
    core = AgentCore(config, communication)
    core.start()
    try:
        envelope = mission_command(config)
        communication.disconnect()
        with pytest.raises(ConnectionError):
            communication.inject(envelope)
        assert core.store.missions() == []
        communication.reconnect()
        communication.inject(envelope)
        core.wait_idle()
        assert (
            core.store.command_result(envelope.payload["command_id"]).status
            == CommandStatus.SUCCEEDED
        )
    finally:
        core.stop()


def test_publish_exception_preserves_outbox_and_does_not_fail_task(tmp_path: Path) -> None:
    config = simulation_config(tmp_path / "publish-failure.sqlite3")
    communication = LocalCommunicationClient()
    flight = RecordingFlightController()
    core = AgentCore(config, communication, flight)
    core.start()
    try:
        with patch.object(communication, "publish", side_effect=ConnectionError("offline")):
            ack = communication.inject(mission_command(config))
            core.wait_idle()
            pending = core.store.pending_outbox()
            assert pending
        assert core.store.command_result(ack.command_id).status == CommandStatus.SUCCEEDED
        calls = list(flight.calls)
        core.flush_outbox()
        assert core.store.pending_outbox() == []
        assert calls == flight.calls
    finally:
        core.stop()


def test_unsent_outbox_survives_core_restart_in_order(tmp_path: Path) -> None:
    config = simulation_config(tmp_path / "outbox-restart.sqlite3")
    first_comm = LocalCommunicationClient()
    first = AgentCore(config, first_comm)
    first.start()
    first_comm.disconnect()
    ids = []
    for index in range(3):
        message = first.store.enqueue(
            "HealthPayload",
            HealthPayload(
                modules={"test_sequence": index},
                is_simulated=True,
            ).to_dict(),
        )
        ids.append(message.message_id)
    first.stop()
    new_comm = LocalCommunicationClient()
    second = AgentCore(config, new_comm)
    second.start()
    try:
        assert [m.message_id for m in new_comm.published[:3]] == ids
        assert second.store.pending_outbox() == []
        assert second.flight.payload_release_count == 0
    finally:
        second.stop()


def test_publish_acceptance_crash_window_uses_stable_message_id(tmp_path: Path) -> None:
    config = simulation_config(tmp_path / "acceptance.sqlite3")
    communication = LocalCommunicationClient()
    core = AgentCore(config, communication)
    core.start()
    try:
        message = core.store.enqueue(
            "HealthPayload", HealthPayload(modules={}, is_simulated=True).to_dict()
        )
        with patch.object(core.store, "mark_published", side_effect=OSError("commit interrupted")):
            with pytest.raises(OSError):
                core.flush_outbox()
        assert len(core.store.pending_outbox()) == 1
        core.flush_outbox()
        assert sum(m.message_id == message.message_id for m in communication.published) == 1
    finally:
        core.stop()


def test_reconnect_never_reexecutes_processed_command(tmp_path: Path) -> None:
    config = simulation_config(tmp_path / "no-replay.sqlite3")
    communication = LocalCommunicationClient()
    flight = RecordingFlightController()
    core = AgentCore(config, communication, flight)
    core.start()
    try:
        envelope = mission_command(config)
        communication.inject(envelope)
        core.wait_idle()
        calls = list(flight.calls)
        communication.disconnect()
        communication.reconnect()
        communication.inject(replace(envelope, message_id=str(uuid.uuid4())))
        assert calls == flight.calls
    finally:
        core.stop()
