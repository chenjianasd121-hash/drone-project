"""Opt-in REAL local EMQX tests. No broker configuration/restart and no hardware access."""

from __future__ import annotations

import json
import os
import subprocess
import sys
import threading
import time
import uuid
from concurrent.futures import ThreadPoolExecutor
from dataclasses import asdict, replace
from pathlib import Path

import pytest
from paho.mqtt import client as mqtt
from paho.mqtt.packettypes import PacketTypes
from paho.mqtt.properties import Properties

from cloudwing_agent.communication.mqtt_client import MqttCommunicationClient
from cloudwing_agent.communication.routing import command_topic
from cloudwing_agent.core import AgentCore
from cloudwing_agent.generated.domain_models import MQTT_TOPICS, AgentStatus
from cloudwing_agent.simulator.agent_scenarios import (
    RecordingFlightController,
    mission_command,
    simulation_config,
)

pytestmark = [
    pytest.mark.emqx,
    pytest.mark.skipif(
        os.environ.get("CLOUDWING_EMQX_TEST") != "1",
        reason="explicit CLOUDWING_EMQX_TEST=1 required",
    ),
]


def wait_until(predicate, timeout=10):
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        if predicate():
            return
        time.sleep(0.02)
    assert predicate(), "real EMQX condition did not become true before timeout"


class Peer:
    def __init__(self, config, topics, *, websocket=False):
        self.messages = []
        self.lock = threading.Lock()
        self.ready = threading.Event()
        self.failures = []
        self.client = mqtt.Client(
            mqtt.CallbackAPIVersion.VERSION2,
            client_id="observer-" + uuid.uuid4().hex,
            protocol=mqtt.MQTTv5,
            transport="websockets" if websocket else "tcp",
        )
        if websocket:
            self.client.ws_set_options(path="/mqtt")
        username, password = config.mqtt_credentials()
        if username:
            self.client.username_pw_set(username, password)

        def connected(client, userdata, flags, reason, properties):
            if reason.is_failure:
                self.failures.append(reason.value)
                self.ready.set()
                return
            client.subscribe([(topic, 1) for topic in topics])

        def subscribed(client, userdata, mid, reasons, properties):
            self.failures.extend(r.value for r in reasons if r.is_failure)
            self.ready.set()

        def received(client, userdata, message):
            if message.payload:
                with self.lock:
                    self.messages.append(json.loads(message.payload))

        self.client.on_connect = connected
        self.client.on_subscribe = subscribed
        self.client.on_message = received

        def published(client, userdata, mid, reason, properties):
            if reason.is_failure:
                self.failures.append(reason.value)

        self.client.on_publish = published
        self.client.connect(
            config.mqtt_host, 8083 if websocket else config.mqtt_port, 10, clean_start=True
        )
        self.client.loop_start()
        if not self.ready.wait(5) or self.failures:
            self.stop()
            raise AssertionError("observer authentication or subscription failed")

    def publish(self, topic, payload, retain=False):
        info = self.client.publish(topic, payload, qos=1, retain=retain)
        info.wait_for_publish(5)
        assert info.is_published(), "test producer did not receive PUBACK"
        assert not self.failures, "test producer received a negative MQTT acknowledgement"

    def send(self, config, envelope, retain=False):
        self.publish(command_topic(config.agent_id), json.dumps(envelope.to_dict()), retain)

    def snapshots(self, message_type=None):
        with self.lock:
            return [
                m
                for m in self.messages
                if message_type is None or m["message_type"] == message_type
            ]

    def ack(self, command_id, status=None):
        return [
            m
            for m in self.snapshots("CommandAck")
            if m["payload"]["command_id"] == command_id
            and (status is None or m["payload"]["status"] == status)
        ]

    def stop(self):
        self.client.disconnect()
        self.client.loop_stop()


def clear_client_session(config):
    client = mqtt.Client(
        mqtt.CallbackAPIVersion.VERSION2, client_id=config.mqtt_client_id, protocol=mqtt.MQTTv5
    )
    username, password = config.mqtt_credentials()
    if username:
        client.username_pw_set(username, password)
    connected = threading.Event()
    failures = []

    def on_connect(client, userdata, flags, reason, props):
        if reason.is_failure:
            failures.append(reason.value)
        connected.set()

    client.on_connect = on_connect
    properties = Properties(PacketTypes.CONNECT)
    properties.SessionExpiryInterval = 0
    client.connect(config.mqtt_host, config.mqtt_port, 10, clean_start=True, properties=properties)
    client.loop_start()
    try:
        assert connected.wait(5) and not failures
    finally:
        client.disconnect()
        client.loop_stop()


@pytest.fixture
def stack(tmp_path):
    token = uuid.uuid4().hex
    config = replace(
        simulation_config(tmp_path / "emqx-events.sqlite3"),
        communication_type="mqtt",
        agent_id="TEST-AGENT-" + token,
        drone_id="TEST-DRONE-" + token,
        mqtt_client_id="cw-test-" + token,
        mqtt_host=os.environ.get("CLOUDWING_EMQX_HOST", "127.0.0.1"),
        mqtt_port=int(os.environ.get("CLOUDWING_EMQX_PORT", "1883")),
        mqtt_tls=False,
        mqtt_local_development=True,
        mqtt_session_expiry_s=60,
        mqtt_connect_timeout_s=3,
        mqtt_puback_timeout_s=1,
        mqtt_reconnect_min_s=0.2,
        mqtt_reconnect_max_s=0.4,
        heartbeat_interval_s=0.2,
        health_interval_s=0.3,
        telemetry_interval_s=0.2,
    )
    config.validate_mqtt()
    mission_id = "TEST-MISSION-" + token
    bindings = dict(agent_id=config.agent_id, drone_id=config.drone_id, mission_id=mission_id)
    topics = [item["name"].format(**bindings) for item in MQTT_TOPICS]
    retained = [item["name"].format(**bindings) for item in MQTT_TOPICS if item["retained"]]
    adapter = MqttCommunicationClient(config)
    flight = RecordingFlightController()
    peer = Peer(config, topics)
    core = AgentCore(config, adapter, flight)
    try:
        core.start()
        yield core, adapter, peer, flight, mission_id
    finally:
        flight.resume.set()
        core.stop()
        clear_client_session(config)
        for topic in [*retained, command_topic(config.agent_id)]:
            peer.publish(topic, b"", retain=True)
        verify = Peer(config, [*retained, command_topic(config.agent_id)])
        try:
            time.sleep(0.1)
            assert not verify.snapshots(), "test retained resources remain on the broker"
        finally:
            verify.stop()
        peer.stop()
        (tmp_path / "emqx-verification.json").write_text(
            json.dumps(
                {
                    "broker": f"{config.mqtt_host}:{config.mqtt_port}",
                    "protocol": "MQTT5",
                    "scope": "REAL_MQTT_SIMULATED_FLIGHT",
                    "agent_id": config.agent_id,
                    "drone_id": config.drone_id,
                    "client_id": config.mqtt_client_id,
                    "session_cleared": True,
                    "retained_cleared_and_verified": True,
                    "sqlite_file": str(config.event_store_file()),
                },
                indent=2,
            ),
            encoding="utf-8",
        )
        print(
            f"[EMQX CLEANED] {config.mqtt_host}:{config.mqtt_port} agent={config.agent_id} "
            f"client={config.mqtt_client_id} retained={len(retained) + 1}; "
            f"SQLite={config.event_store_file()}"
        )


def test_emqx_idle_state_query_periodic_reports(stack):
    core, adapter, peer, flight, mission_id = stack
    assert adapter.is_connected
    wait_until(lambda: len(peer.snapshots("AgentHeartbeat")) >= 2)
    wait_until(lambda: len(peer.snapshots("TelemetryPayload")) >= 2)
    assert peer.snapshots("HealthPayload")
    query = replace(mission_command(core.config, command_type="STATE_QUERY"), mission_id=None)
    peer.send(core.config, query)
    wait_until(lambda: peer.ack(query.payload["command_id"], "SUCCEEDED"))
    assert flight.calls == []
    telemetry = peer.snapshots("TelemetryPayload")[-1]
    assert telemetry["payload"]["is_simulated"] is True
    assert telemetry["payload"]["captured_at"] <= telemetry["occurred_at"]
    assert adapter.metrics["qos0_local_send_complete"] > 0


def test_emqx_real_delivery_ack_events_duplicate_and_expiry(stack):
    core, adapter, peer, flight, mission_id = stack
    start = mission_command(core.config, mission_id=mission_id)
    peer.send(core.config, start)
    wait_until(lambda: peer.ack(start.payload["command_id"], "SUCCEEDED"))
    assert flight.payload_release_count == 1
    assert core.store.mission(mission_id).status.value == "COMPLETED"
    events = peer.snapshots("MissionEventPayload")
    assert events[-1]["payload"]["to_state"] == "COMPLETED"
    assert [m["payload"]["sequence"] for m in events] == list(range(1, len(events) + 1))
    calls = list(flight.calls)
    peer.send(core.config, start)
    wait_until(lambda: len(peer.ack(start.payload["command_id"], "SUCCEEDED")) >= 2)
    assert flight.calls == calls
    expired = mission_command(core.config, mission_id=mission_id + "-expired", expires_in_s=-1)
    peer.send(core.config, expired)
    wait_until(lambda: peer.ack(expired.payload["command_id"], "REJECTED"))
    assert peer.ack(expired.payload["command_id"])[-1]["payload"]["error_code"] == "COMMAND_EXPIRED"
    assert flight.calls == calls


def test_emqx_retained_live_command_is_rejected(stack):
    core, adapter, peer, flight, mission_id = stack
    retained = mission_command(core.config, mission_id=mission_id)
    peer.send(core.config, retained, retain=True)
    wait_until(lambda: adapter.metrics["invalid_transport_message"] >= 1)
    assert core.store.missions() == []
    assert flight.calls == []
    peer.publish(command_topic(core.config.agent_id), b"", retain=True)


def test_emqx_disconnect_snapshot_before_ordered_reliable_replay(stack):
    core, adapter, peer, flight, mission_id = stack
    flight.pause_action = "arm"
    start = mission_command(core.config, mission_id=mission_id)
    peer.send(core.config, start)
    assert flight.entered.wait(5)
    adapter.stop()  # Only this test client is stopped. EMQX continues running.
    flight.resume.set()
    core.manager.wait_idle()
    pending = core.store.pending_outbox()
    assert pending and len(core.store.latest_outbox()) <= 3
    time.sleep(0.1)
    before = len(peer.snapshots())
    calls = list(flight.calls)
    adapter.start(core._handle, core._on_connected)
    wait_until(lambda: not core.store.pending_outbox())
    pending_ids = [m.message_id for _, m in pending]
    wait_until(
        lambda: all(any(m["message_id"] == pid for m in peer.snapshots()) for pid in pending_ids)
    )
    replay = peer.snapshots()[before:]
    assert replay[0]["message_type"] == "AgentHeartbeat"
    assert replay[0]["payload"]["modules"]["missions"][0]["mission"]["status"] == "COMPLETED"
    assert [m["message_id"] for m in replay if m["message_id"] in pending_ids] == pending_ids
    assert flight.calls == calls


def test_emqx_restart_reconciliation_keeps_delivery_once(stack):
    core, adapter, peer, flight, mission_id = stack
    flight.pause_action = "return_home"
    start = mission_command(core.config, mission_id=mission_id)
    peer.send(core.config, start)
    assert flight.entered.wait(5)
    assert flight.payload_release_count == 1
    with ThreadPoolExecutor(max_workers=1) as executor:
        stopped = executor.submit(core.stop)
        assert core.manager._cancel.wait(3)
        flight.resume.set()
        stopped.result(timeout=6)
    fresh_flight = RecordingFlightController()
    restarted = AgentCore(core.config, flight=fresh_flight)
    restarted.start()
    try:
        count = len(peer.ack(start.payload["command_id"]))
        peer.send(core.config, start)
        wait_until(lambda: len(peer.ack(start.payload["command_id"])) > count)
        assert restarted.store.reconciliation_required(mission_id)
        assert restarted.store.delivery_attempt(mission_id)["outcome"] == "SUCCESS"
        assert fresh_flight.calls == []
    finally:
        restarted.stop()


def test_emqx_abort_command_stops_following_actions(stack):
    core, adapter, peer, flight, mission_id = stack
    flight.pause_action = "arm"
    peer.send(core.config, mission_command(core.config, mission_id=mission_id))
    assert flight.entered.wait(5)
    abort = mission_command(
        core.config,
        mission_id=mission_id,
        command_type="MISSION_ABORT",
        version=core.store.mission(mission_id).version,
    )
    peer.send(core.config, abort)
    wait_until(lambda: peer.ack(abort.payload["command_id"], "ACKNOWLEDGED"))
    flight.resume.set()
    wait_until(lambda: peer.ack(abort.payload["command_id"], "SUCCEEDED"))
    assert flight.calls == ["arm", "abort_current_action"]


def test_emqx_connection_loss_will_reconnect_and_graceful_offline(stack):
    core, adapter, peer, flight, mission_id = stack
    wait_until(lambda: peer.snapshots("AgentHeartbeat"))
    generation = adapter.connection_generation
    # Close only the socket belonging to this uniquely identified test Paho client.
    adapter._session.client._sock_close()
    wait_until(
        lambda: any(
            m["payload"]["agent_status"] == AgentStatus.OFFLINE
            for m in peer.snapshots("AgentHeartbeat")
        )
    )
    wait_until(lambda: adapter.is_connected and adapter.connection_generation > generation)
    wait_until(
        lambda: (
            peer.snapshots("AgentHeartbeat")[-1]["payload"]["agent_status"] == AgentStatus.ONLINE
        )
    )
    core.stop()
    wait_until(
        lambda: (
            peer.snapshots("AgentHeartbeat")[-1]["payload"]["agent_status"] == AgentStatus.OFFLINE
        )
    )
    assert not adapter.worker_threads


def test_emqx_resident_cli_and_generated_json_over_websocket(stack, tmp_path):
    core, adapter, peer, flight, mission_id = stack
    core.stop()
    config_path = tmp_path / "resident.json"
    config_path.write_text(json.dumps(asdict(core.config)), encoding="utf-8-sig")
    generator = Path(__file__).resolve().parents[1] / "scripts/generate_mqtt_command.py"
    output = tmp_path / "query.json"
    generated = subprocess.run(
        [sys.executable, str(generator), "--config", str(config_path), "--output", str(output)],
        capture_output=True,
        text=True,
        timeout=5,
    )
    assert generated.returncode == 0, generated.stderr
    query = json.loads(output.read_text(encoding="utf-8"))
    topics = [
        item["name"].format(
            agent_id=core.config.agent_id, drone_id=core.config.drone_id, mission_id=mission_id
        )
        for item in MQTT_TOPICS
    ]
    browser = Peer(core.config, topics, websocket=True)
    log = tmp_path / "resident.log"
    with log.open("w", encoding="utf-8") as handle:
        process = subprocess.Popen(
            [sys.executable, "-u", "-m", "cloudwing_agent.mqtt_main", "--config", str(config_path)],
            stdout=handle,
            stderr=handle,
        )
    try:
        wait_until(lambda: "READY" in log.read_text(encoding="utf-8"))
        browser.publish(command_topic(core.config.agent_id), json.dumps(query))
        wait_until(lambda: browser.ack(query["payload"]["command_id"], "SUCCEEDED"))
        result = browser.ack(query["payload"]["command_id"], "SUCCEEDED")[-1]
        assert result["payload"]["flight_controller_ack"]["missions"] == []
    finally:
        process.terminate()  # Only this test subprocess; also exercises abrupt client loss.
        process.wait(timeout=5)
        browser.stop()


def test_emqx_loopback_test_proxy_offline_online(stack):
    import importlib.util

    core, adapter, peer, flight, mission_id = stack
    spec = importlib.util.spec_from_file_location(
        "mqtt_test_proxy", Path(__file__).resolve().parents[1] / "scripts/mqtt_test_proxy.py"
    )
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    proxy = module.Proxy(port=0)
    thread = threading.Thread(target=proxy.serve_forever)
    thread.start()
    adapter.stop()
    adapter.config = replace(core.config, mqtt_port=proxy.server_address[1])
    try:
        adapter.start(core._handle, core._on_connected)
        flight.pause_action = "arm"
        start = mission_command(core.config, mission_id=mission_id)
        peer.send(core.config, start)
        assert flight.entered.wait(5)
        proxy.go_offline()
        wait_until(lambda: not adapter.is_connected)
        flight.resume.set()
        core.manager.wait_idle()
        assert core.store.pending_outbox()
        calls = list(flight.calls)
        proxy.online.set()
        wait_until(lambda: peer.ack(start.payload["command_id"], "SUCCEEDED"))
        assert calls == flight.calls
    finally:
        adapter.stop()
        proxy.go_offline()
        proxy.shutdown()
        proxy.server_close()
        thread.join()
