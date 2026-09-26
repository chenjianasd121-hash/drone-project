from __future__ import annotations

import json
import queue
import threading
import time
from dataclasses import replace
from types import SimpleNamespace
from unittest.mock import patch

import pytest

from cloudwing_agent.communication.mqtt_client import MqttCommunicationClient, MqttConnectionError
from cloudwing_agent.communication.routing import command_topic, decode_command, route_for
from cloudwing_agent.config import ConfigurationError
from cloudwing_agent.core import AgentCore
from cloudwing_agent.flight.models import utc_now
from cloudwing_agent.generated.domain_models import (
    AgentHeartbeat,
    AgentStatus,
    CommandAck,
    CommandStatus,
    MessageEnvelope,
    MissionCommand,
)
from cloudwing_agent.simulator.agent_scenarios import mission_command, simulation_config
from cloudwing_agent.storage import LocalEventStore


def wait_until(predicate, timeout=3):
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        if predicate():
            return
        time.sleep(0.01)
    assert predicate()


def reason(value):
    return SimpleNamespace(value=value, is_failure=value >= 128)


class FakeClient:
    def __init__(self, factory, **kwargs):
        self.factory = factory
        self.kwargs = kwargs
        self.events = queue.Queue()
        self.mid = 0
        self.acks = []
        self.published = []
        self.subscriptions = []
        self.disconnected = False
        self.loop_thread = None
        self.will = None
        self.username = None
        self.tls_context = None

    def user_data_set(self, value):
        self.session = value

    def max_queued_messages_set(self, value):
        assert value == 1

    def max_inflight_messages_set(self, value):
        assert value == 1

    def username_pw_set(self, username, password):
        self.username = username

    def tls_set_context(self, context):
        self.tls_context = context

    def will_set(self, topic, payload, **kwargs):
        self.will = (topic, json.loads(payload), kwargs)

    def connect(self, *args, **kwargs):
        self.connect_args = kwargs
        self.events.put(
            lambda: self.on_connect(self, self.session, None, reason(self.factory.connack), None)
        )

    def subscribe(self, topic, options):
        self.mid += 1
        mid = self.mid
        self.subscriptions.append((topic, options))
        if self.factory.suback is not None:
            self.events.put(
                lambda: self.on_subscribe(
                    self, self.session, mid, [reason(self.factory.suback)], None
                )
            )
        return 0, mid

    def publish(self, topic, payload, **kwargs):
        self.mid += 1
        mid = self.mid
        self.published.append((topic, json.loads(payload), kwargs))
        if self.factory.puback is not None:
            self.events.put(
                lambda: self.on_publish(self, self.session, mid, reason(self.factory.puback), None)
            )
        return SimpleNamespace(rc=0, mid=mid)

    def loop(self, timeout=0.1):
        self.loop_thread = threading.current_thread().name
        try:
            self.events.get(timeout=0.005)()
        except queue.Empty:
            pass
        return 0

    def disconnect(self):
        self.disconnected = True

    def ack(self, mid, qos):
        self.acks.append(mid)
        return 0

    def incoming(self, envelope, mid=80, *, retain=False, topic=None):
        message = SimpleNamespace(
            topic=topic or command_topic(envelope.agent_id),
            retain=retain,
            qos=1,
            payload=json.dumps(envelope.to_dict()).encode(),
            mid=mid,
        )
        self.on_message(self, self.session, message)
        return message


class Factory:
    def __init__(self, *, connack=0, suback=1, puback=0):
        self.clients = []
        self.connack, self.suback, self.puback = connack, suback, puback

    def __call__(self, **kwargs):
        client = FakeClient(self, **kwargs)
        self.clients.append(client)
        return client


@pytest.fixture
def mqtt_config(tmp_path):
    return replace(
        simulation_config(tmp_path / "mqtt.sqlite3"),
        communication_type="mqtt",
        mqtt_host="127.0.0.1",
        mqtt_port=1883,
        mqtt_client_id="unit-client",
        mqtt_tls=False,
        mqtt_local_development=True,
        mqtt_connect_timeout_s=0.5,
        mqtt_puback_timeout_s=0.1,
        mqtt_reconnect_min_s=0.05,
        mqtt_reconnect_max_s=0.1,
        heartbeat_interval_s=0.1,
        health_interval_s=0.1,
        telemetry_interval_s=0.1,
    )


def saved_ack(envelope):
    return CommandAck(
        command_id=envelope.payload["command_id"],
        status=CommandStatus.RECEIVED,
        message="saved",
        acknowledged_at=envelope.occurred_at,
    )


def outgoing(config):
    return MessageEnvelope(
        schema_version="1.0.0",
        message_id="outbound-1",
        message_type="AgentHeartbeat",
        occurred_at=utc_now(),
        producer="AGENT",
        trace_id="unit-trace",
        agent_id=config.agent_id,
        drone_id=config.drone_id,
        payload=AgentHeartbeat(
            agent_version="test", agent_status=AgentStatus.ONLINE, modules={"is_simulated": True}
        ).to_dict(),
    )


def test_ready_requires_suback_and_repeated_start_stop_leave_no_threads(mqtt_config):
    factory = Factory()
    adapter = MqttCommunicationClient(mqtt_config, client_factory=factory)
    callbacks = []
    adapter.start(saved_ack, lambda: callbacks.append(threading.current_thread().name))
    first = factory.clients[0]
    assert adapter.is_connected
    assert callbacks == ["cloudwing-mqtt-inbound"]
    assert first.kwargs["manual_ack"] is True
    assert first.kwargs["protocol"].value == 5
    assert first.subscriptions[0][1].retainAsPublished is True
    adapter.start(saved_ack, lambda: None)
    assert len(factory.clients) == 1
    threads = adapter.worker_threads
    adapter.stop()
    adapter.stop()
    assert all(not t.is_alive() for t in threads) and first.disconnected
    adapter.start(saved_ack, lambda: None)
    adapter.stop()
    assert len(factory.clients) == 2


@pytest.mark.parametrize(
    ("connack", "suback", "code"),
    [
        (135, 1, "CONNACK_REJECTED"),
        (0, 128, "SUBACK_REJECTED"),
        (0, 0, "SUBACK_REJECTED"),
        (0, None, "TIMEOUT"),
    ],
)
def test_auth_subscription_and_timeout_fail_closed(mqtt_config, connack, suback, code):
    factory = Factory(connack=connack, suback=suback)
    adapter = MqttCommunicationClient(mqtt_config, client_factory=factory)
    with pytest.raises(MqttConnectionError, match=code):
        adapter.start(saved_ack, lambda: None)
    assert not adapter.is_connected
    assert not adapter.worker_threads


@pytest.mark.parametrize("puback", [None, 135])
def test_puback_timeout_or_negative_result_is_not_success(mqtt_config, puback):
    factory = Factory(puback=puback)
    adapter = MqttCommunicationClient(mqtt_config, client_factory=factory)
    adapter.start(saved_ack, lambda: None)
    try:
        assert not adapter.publish(outgoing(mqtt_config))
        assert adapter.metrics["publish_unconfirmed"] == 1
    finally:
        adapter.stop()


def test_puback_success_and_qos0_local_completion_are_distinct(mqtt_config):
    factory = Factory()
    adapter = MqttCommunicationClient(mqtt_config, client_factory=factory)
    adapter.start(saved_ack, lambda: None)
    try:
        envelope = outgoing(mqtt_config)
        assert adapter.publish(envelope)
        assert adapter.metrics["puback_success"] == 1
        telemetry = replace(
            envelope,
            message_type="TelemetryPayload",
            payload={
                "captured_at": envelope.occurred_at,
                "is_simulated": True,
            },
        )
        assert adapter.publish(telemetry)
        assert adapter.metrics["qos0_local_send_complete"] == 1
        assert factory.clients[0].published[-1][2]["qos"] == 0
    finally:
        adapter.stop()


def test_durable_commit_precedes_inbound_puback(mqtt_config):
    factory = Factory()
    store = LocalEventStore(
        mqtt_config.event_store_file(), agent_id=mqtt_config.agent_id, drone_id=mqtt_config.drone_id
    )
    entered, release = threading.Event(), threading.Event()

    def handler(envelope):
        entered.set()
        assert release.wait(2)
        return store.register_command(envelope, MissionCommand.from_dict(envelope.payload))[1]

    adapter = MqttCommunicationClient(mqtt_config, client_factory=factory)
    adapter.start(handler, lambda: None)
    try:
        envelope = mission_command(mqtt_config)
        client = factory.clients[0]
        client.incoming(envelope)
        assert entered.wait(1)
        assert not client.acks
        release.set()
        wait_until(lambda: client.acks == [80])
        assert store.command_result(envelope.payload["command_id"]).status == CommandStatus.RECEIVED
    finally:
        release.set()
        adapter.stop()
        store.close()


def test_database_failure_does_not_ack_and_recycles_connection(mqtt_config):
    factory = Factory()
    adapter = MqttCommunicationClient(mqtt_config, client_factory=factory)

    def failed(_):
        raise OSError("database unavailable")

    adapter.start(failed, lambda: None)
    try:
        client = factory.clients[0]
        client.incoming(mission_command(mqtt_config))
        wait_until(lambda: adapter.metrics["inbound_persistence_failed"] == 1)
        assert client.acks == []
        wait_until(lambda: len(factory.clients) >= 2)
    finally:
        adapter.stop()


@pytest.mark.parametrize("kind", ["retain", "topic", "binding", "source", "malformed"])
def test_invalid_inbound_is_rejected_without_business_execution(mqtt_config, kind):
    factory = Factory()
    adapter = MqttCommunicationClient(mqtt_config, client_factory=factory)
    called = []
    adapter.start(lambda message: called.append(message), lambda: None)
    try:
        envelope = mission_command(mqtt_config)
        client = factory.clients[0]
        if kind == "binding":
            envelope = replace(envelope, drone_id="other")
        if kind == "source":
            envelope = replace(envelope, producer="AGENT")
        if kind == "malformed":
            envelope = replace(envelope, payload={})
        client.incoming(
            envelope, retain=kind == "retain", topic="other/topic" if kind == "topic" else None
        )
        wait_until(lambda: client.acks == [80])
        assert called == []
    finally:
        adapter.stop()


def test_full_queue_withholds_confirmation(mqtt_config):
    config = replace(mqtt_config, mqtt_inbound_queue_size=1)
    factory = Factory()
    entered, release = threading.Event(), threading.Event()

    def handler(message):
        entered.set()
        release.wait(2)
        return saved_ack(message)

    adapter = MqttCommunicationClient(config, client_factory=factory)
    adapter.start(handler, lambda: None)
    try:
        client = factory.clients[0]
        envelope = mission_command(config)
        client.incoming(envelope, 1)
        assert entered.wait(1)
        client.incoming(envelope, 2)
        client.incoming(envelope, 3)
        assert adapter.metrics["inbound_queue_full"] == 1
        assert 3 not in client.acks
    finally:
        release.set()
        adapter.stop()


def test_tls_and_credentials_cannot_be_silently_downgraded(mqtt_config, monkeypatch):
    with pytest.raises(ConfigurationError, match="TLS"):
        replace(mqtt_config, mqtt_local_development=False).validate_mqtt()
    with pytest.raises(ConfigurationError, match="loopback"):
        replace(mqtt_config, mqtt_host="example.com").validate_mqtt()
    monkeypatch.delenv(mqtt_config.mqtt_username_env, raising=False)
    monkeypatch.delenv(mqtt_config.mqtt_password_env, raising=False)
    production = replace(
        mqtt_config, mqtt_tls=True, mqtt_local_development=False, mqtt_host="broker.example.com"
    )
    with pytest.raises(ConfigurationError, match="credentials"):
        production.mqtt_credentials()
    monkeypatch.setenv(production.mqtt_username_env, "device-only")
    monkeypatch.setenv(production.mqtt_password_env, "secret-not-in-config")
    adapter = MqttCommunicationClient(production, client_factory=Factory())
    session = adapter._new_session()
    assert session.client.tls_context.check_hostname is True
    assert session.client.tls_context.verify_mode == 2
    assert "secret-not-in-config" not in repr(production)


def test_idle_reports_and_outbox_do_not_block_mission(mqtt_config):
    factory = Factory(puback=None)
    adapter = MqttCommunicationClient(mqtt_config, client_factory=factory)
    core = AgentCore(mqtt_config, adapter)
    core.start()
    try:
        envelope = mission_command(mqtt_config)
        factory.clients[0].incoming(envelope)
        wait_until(lambda: core.store.missions())
        core.manager.wait_idle()
        assert core.store.mission(envelope.mission_id).status.value == "COMPLETED"
        assert core.store.pending_outbox()
        assert len(core.store.latest_outbox()) <= 3
    finally:
        core.stop()


def test_contract_routes_and_reserved_vision_route(mqtt_config):
    envelope = outgoing(mqtt_config)
    assert route_for(envelope).retained is True
    vision = replace(envelope, message_type="VisionStatusPayload", mission_id="mission-1")
    assert route_for(vision).topic == "cloudwing/missions/mission-1/vision"
    raw = json.dumps(mission_command(mqtt_config).to_dict()).encode()
    assert decode_command(raw, agent_id=mqtt_config.agent_id, drone_id=mqtt_config.drone_id)


def test_latest_outbox_compacts_and_preserves_reliable_rows(mqtt_config):
    path = mqtt_config.event_store_file()
    store = LocalEventStore(path, agent_id=mqtt_config.agent_id, drone_id=mqtt_config.drone_id)
    envelope = mission_command(mqtt_config)
    store.register_command(envelope, MissionCommand.from_dict(envelope.payload))
    for _ in range(5):
        store.enqueue("AgentHeartbeat", outgoing(mqtt_config).payload)
    store.close()
    store = LocalEventStore(
        path, agent_id=mqtt_config.agent_id, drone_id=mqtt_config.drone_id, coalesce_status=True
    )
    try:
        assert len(store.pending_outbox()) == 1
        assert len(store.latest_outbox()) == 1
        old = store.latest_outbox()[0]
        new = store.enqueue("AgentHeartbeat", outgoing(mqtt_config).payload)
        store.mark_latest_published(old.message_id)
        assert store.latest_outbox()[0].message_id == new.message_id
        assert store.command_result(envelope.payload["command_id"]).status == CommandStatus.RECEIVED
    finally:
        store.close()


def test_reconnect_gates_reliable_messages_on_new_snapshot_puback(mqtt_config):
    factory = Factory()
    adapter = MqttCommunicationClient(mqtt_config, client_factory=factory)
    adapter.start(saved_ack, lambda: None)
    try:
        heartbeat = outgoing(mqtt_config)
        ack = replace(
            heartbeat,
            message_type="CommandAck",
            payload=saved_ack(mission_command(mqtt_config)).to_dict(),
        )
        assert not adapter.publish(ack)
        assert adapter.publish(heartbeat)
        assert adapter.publish(ack)
        generation = adapter.connection_generation
        adapter.request_reconnect()
        wait_until(lambda: adapter.is_connected and adapter.connection_generation > generation)
        assert not adapter.publish(ack)
        assert adapter.publish(replace(heartbeat, occurred_at=utc_now()))
        assert adapter.publish(ack)
    finally:
        adapter.stop()


def test_expired_qos0_is_discarded_without_rewriting_capture_time(mqtt_config):
    factory = Factory()
    adapter = MqttCommunicationClient(mqtt_config, client_factory=factory)
    adapter.start(saved_ack, lambda: None)
    try:
        assert adapter.publish(outgoing(mqtt_config))
        stale = replace(
            outgoing(mqtt_config),
            message_type="TelemetryPayload",
            payload={
                "captured_at": "2000-01-01T00:00:00Z",
                "is_simulated": True,
            },
        )
        assert not adapter.publish(stale)
        assert len(factory.clients[0].published) == 1
        assert adapter.metrics["expired_publish_blocked"] == 1
        assert stale.payload["captured_at"] == "2000-01-01T00:00:00Z"
    finally:
        adapter.stop()


def test_stop_interrupts_reconnect_backoff(mqtt_config):
    config = replace(mqtt_config, mqtt_reconnect_min_s=0.5, mqtt_reconnect_max_s=0.5)
    factory = Factory()
    adapter = MqttCommunicationClient(config, client_factory=factory)
    adapter.start(saved_ack, lambda: None)
    adapter.request_reconnect()
    adapter.stop()
    count = len(factory.clients)
    time.sleep(0.6)
    assert len(factory.clients) == count
    assert not adapter.worker_threads


def test_socket_connect_failure_cleans_threads(mqtt_config):
    factory = Factory()
    adapter = MqttCommunicationClient(mqtt_config, client_factory=factory)
    with patch.object(FakeClient, "connect", side_effect=OSError("denied")):
        with pytest.raises(MqttConnectionError, match="MQTT_CONNECT_FAILED"):
            adapter.start(saved_ack, lambda: None)
    assert not adapter.worker_threads


def test_old_generation_messages_cannot_reach_handler(mqtt_config):
    factory = Factory()
    adapter = MqttCommunicationClient(mqtt_config, client_factory=factory)
    called = []

    def handler(envelope):
        called.append(envelope.message_id)
        return saved_ack(envelope)

    adapter.start(handler, lambda: None)
    try:
        old = factory.clients[0]
        adapter.request_reconnect()
        wait_until(lambda: adapter.is_connected and len(factory.clients) == 2)
        old.incoming(mission_command(mqtt_config))
        assert called == []
        factory.clients[1].incoming(mission_command(mqtt_config))
        wait_until(lambda: len(called) == 1)
    finally:
        adapter.stop()


def test_older_telemetry_never_overwrites_latest_sample(mqtt_config):
    store = LocalEventStore(
        mqtt_config.event_store_file(),
        agent_id=mqtt_config.agent_id,
        drone_id=mqtt_config.drone_id,
        coalesce_status=True,
    )
    try:
        current = store.enqueue(
            "TelemetryPayload", {"captured_at": utc_now(), "is_simulated": True}
        )
        store.enqueue(
            "TelemetryPayload", {"captured_at": "2000-01-01T00:00:00Z", "is_simulated": True}
        )
        assert store.latest_outbox()[0].message_id == current.message_id
        for _ in range(50):
            store.enqueue("TelemetryPayload", {"captured_at": utc_now(), "is_simulated": True})
        assert len(store.latest_outbox()) == 1
        assert store.pending_outbox() == []
    finally:
        store.close()
