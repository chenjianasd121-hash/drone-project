from dataclasses import replace

import pytest

from cloudwing_agent.communication import LocalCommunicationClient
from cloudwing_agent.core import AgentCore
from cloudwing_agent.flight import OperationStatus, SimulatedFlightController
from cloudwing_agent.generated.domain_models import CommandStatus, MissionStatus
from cloudwing_agent.simulator.agent_scenarios import mission_command, simulation_config


def test_each_mission_departs_from_and_returns_to_its_own_station(tmp_path):
    config = simulation_config(tmp_path / "origin.sqlite3")
    communication = LocalCommunicationClient()
    core = AgentCore(config, communication)
    core.start()
    try:
        for index, (latitude, longitude) in enumerate([(23.7545, 114.7303), (22.5431, 114.0579)]):
            mission_id = f"mission-{index}"
            envelope = mission_command(config, mission_id=mission_id)
            envelope = replace(
                envelope,
                payload={
                    **envelope.payload,
                    "simulation_origin": {
                        "station_id": f"station-{index}",
                        "latitude_deg": latitude,
                        "longitude_deg": longitude,
                    },
                    "mission": {
                        **envelope.payload["mission"],
                        "target_latitude_deg": latitude + 0.001,
                        "target_longitude_deg": longitude + 0.001,
                    },
                },
            )
            communication.inject(envelope)
            core.wait_idle()
            assert core.store.mission(mission_id).status == MissionStatus.COMPLETED
            telemetry = [
                m
                for m in communication.published
                if m.message_type == "TelemetryPayload" and m.mission_id == mission_id
            ]
            assert len(telemetry) >= 3
            assert telemetry[0].payload["latitude_deg"] == latitude
            assert telemetry[0].payload["longitude_deg"] == longitude
            assert telemetry[-1].payload["latitude_deg"] == latitude
            assert telemetry[-1].payload["longitude_deg"] == longitude
            assert telemetry[-1].payload["relative_altitude_m"] == 0
            assert telemetry[-1].payload["is_armed"] is False
            assert any(m.payload["latitude_deg"] == latitude + 0.001 for m in telemetry)
            assert all(m.payload["is_simulated"] for m in telemetry)
            assert all(abs(m.payload["latitude_deg"] - latitude) < 0.01 for m in telemetry)
            assert all(m.correlation_id == envelope.message_id for m in telemetry)
        assert core.flight.payload_release_count == 2
    finally:
        core.stop()


def test_command_without_dispatch_origin_is_rejected_before_any_flight_action(tmp_path):
    config = simulation_config(tmp_path / "missing.sqlite3")
    communication = LocalCommunicationClient()
    core = AgentCore(config, communication)
    core.start()
    try:
        envelope = mission_command(config)
        payload = dict(envelope.payload)
        payload.pop("simulation_origin")
        result = communication.inject(replace(envelope, payload=payload))
        assert result.status == CommandStatus.REJECTED
        assert result.error_code == "SIMULATION_ORIGIN_REQUIRED"
        assert core.store.missions() == []
        assert core.flight.payload_release_count == 0
        assert core.flight.get_telemetry().data.is_armed is False
        assert all(
            m.mission_id is None
            for m in communication.published
            if m.message_type == "TelemetryPayload"
        )
    finally:
        core.stop()


@pytest.mark.parametrize(
    "latitude,longitude", [(91, 114), (23, 181), (float("nan"), 114), (True, 114)]
)
def test_invalid_simulation_origin_does_not_change_position(latitude, longitude):
    flight = SimulatedFlightController()
    flight.connect()
    before = flight.get_telemetry().data
    result = flight.set_simulation_origin(latitude, longitude)
    assert result.status == OperationStatus.REJECTED
    assert flight.get_telemetry().data.latitude_deg == before.latitude_deg
    assert flight.get_telemetry().data.longitude_deg == before.longitude_deg


def test_origin_cannot_be_changed_while_simulator_is_armed_or_airborne():
    flight = SimulatedFlightController(allow_actuation=True)
    flight.connect()
    flight.set_simulation_origin(23, 114)
    flight.arm()
    assert flight.set_simulation_origin(24, 115).error_code == "SIMULATION_NOT_IDLE"
    flight.takeoff(8)
    assert flight.set_simulation_origin(24, 115).error_code == "SIMULATION_NOT_IDLE"
    assert flight.get_telemetry().data.latitude_deg == 23
