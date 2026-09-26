"""Paho 2.1 / Callback API v2 / MQTT 5 adapter with manual durable inbound acknowledgement."""

from __future__ import annotations

import json
import logging
import queue
import ssl
import threading
import time
import uuid
from collections import Counter
from collections.abc import Callable
from dataclasses import dataclass, field
from typing import Any

from paho.mqtt import client as mqtt
from paho.mqtt.packettypes import PacketTypes
from paho.mqtt.properties import Properties
from paho.mqtt.subscribeoptions import SubscribeOptions

from cloudwing_agent import __version__
from cloudwing_agent.config import AgentConfig
from cloudwing_agent.flight.models import utc_now
from cloudwing_agent.generated.domain_models import (
    MQTT_SCHEMA_VERSION,
    AgentHeartbeat,
    AgentStatus,
    MessageEnvelope,
)
from cloudwing_agent.mission.state_machine import AgentError

from .client import CommunicationClient, MessageHandler
from .routing import (
    command_topic,
    decode_command,
    definition,
    remaining_lifetime,
    route_for,
    validate_outbound,
)

LOGGER = logging.getLogger(__name__)


class MqttConnectionError(RuntimeError):
    pass


@dataclass(slots=True)
class _Session:
    generation: int
    client: Any
    subscribed: threading.Event = field(default_factory=threading.Event)
    ready: threading.Event = field(default_factory=threading.Event)
    snapshot_confirmed: threading.Event = field(default_factory=threading.Event)
    recycle: threading.Event = field(default_factory=threading.Event)
    puback: threading.Condition = field(default_factory=threading.Condition)
    results: dict[int, int] = field(default_factory=dict)
    subscription_mid: int | None = None


class MqttCommunicationClient(CommunicationClient):
    background_delivery = True

    def __init__(
        self, config: AgentConfig, *, client_factory: Callable[..., Any] = mqtt.Client
    ) -> None:
        config.validate_mqtt()
        self.config = config
        self._factory = client_factory
        self._lifecycle = threading.RLock()
        self._publish_lock = threading.Lock()
        self._stop = threading.Event()
        self._started = threading.Event()
        self._fatal = threading.Event()
        self._queue: queue.Queue[tuple[_Session, Any]] = queue.Queue(config.mqtt_inbound_queue_size)
        self._session: _Session | None = None
        self._threads: list[threading.Thread] = []
        self._handler: MessageHandler | None = None
        self._on_connected: Callable[[], None] | None = None
        self._generation = 0
        self.last_error: str | None = None
        self.metrics: Counter[str] = Counter()

    @property
    def is_connected(self) -> bool:
        session = self._session
        return bool(
            session
            and session.ready.is_set()
            and not session.recycle.is_set()
            and not self._stop.is_set()
        )

    @property
    def connection_generation(self) -> int:
        return self._generation

    @property
    def fatal_error(self) -> str | None:
        return self.last_error if self._fatal.is_set() else None

    @property
    def worker_threads(self) -> tuple[threading.Thread, ...]:
        return tuple(self._threads)

    def start(self, handler: MessageHandler, on_connected: Callable[[], None]) -> None:
        with self._lifecycle:
            if any(t.is_alive() for t in self._threads):
                if self.is_connected:
                    return
                raise MqttConnectionError("MQTT client is already starting or reconnecting")
            self.config.mqtt_credentials()
            self._handler, self._on_connected = handler, on_connected
            self._stop.clear()
            self._started.clear()
            self._fatal.clear()
            self.last_error = None
            self._queue = queue.Queue(self.config.mqtt_inbound_queue_size)
            self._threads = [
                threading.Thread(target=self._receive_worker, name="cloudwing-mqtt-inbound"),
                threading.Thread(target=self._network_worker, name="cloudwing-mqtt-network"),
            ]
            try:
                for thread in self._threads:
                    thread.start()
            except BaseException:
                self.stop()
                raise
        deadline = time.monotonic() + self.config.mqtt_connect_timeout_s
        while time.monotonic() < deadline and not self._fatal.is_set() and not self._stop.is_set():
            if self._started.wait(0.02):
                return
        error = self.last_error or "MQTT_CONNECT_OR_SUBACK_TIMEOUT"
        self.stop()
        raise MqttConnectionError(error)

    def stop(self) -> None:
        with self._lifecycle:
            self._stop.set()
            session = self._session
            if session:
                session.ready.clear()
                session.recycle.set()
                with session.puback:
                    session.puback.notify_all()
            for thread in self._threads:
                if thread.ident is not None and thread is not threading.current_thread():
                    thread.join(self.config.mqtt_connect_timeout_s + 2)
            if any(t.is_alive() for t in self._threads):
                raise MqttConnectionError("MQTT_WORKER_STOP_TIMEOUT")
            self._threads = []
            self._session = None
            self._handler = None
            self._on_connected = None

    def request_reconnect(self) -> None:
        """Recycle only this client connection; does not operate the Broker."""
        session = self._session
        if session:
            session.ready.clear()
            session.recycle.set()

    def offline_envelope(self) -> MessageEnvelope:
        payload = AgentHeartbeat(
            agent_version=__version__,
            agent_status=AgentStatus.OFFLINE,
            modules={
                "is_simulated": self.config.run_mode == "simulation",
                "reason": "MQTT_CONNECTION_LOST",
                "timestamp_is_will_prepared_at": True,
            },
        )
        return MessageEnvelope(
            schema_version=MQTT_SCHEMA_VERSION,
            message_id=str(uuid.uuid4()),
            message_type="AgentHeartbeat",
            occurred_at=utc_now(),
            producer="AGENT",
            trace_id=str(uuid.uuid4()),
            agent_id=self.config.agent_id,
            drone_id=self.config.drone_id,
            payload=payload.to_dict(),
        )

    def _new_session(self) -> _Session:
        self._generation += 1
        client = self._factory(
            callback_api_version=mqtt.CallbackAPIVersion.VERSION2,
            client_id=self.config.mqtt_client_id,
            protocol=mqtt.MQTTv5,
            manual_ack=True,
            reconnect_on_failure=False,
        )
        client.connect_timeout = self.config.mqtt_connect_timeout_s
        client.max_queued_messages_set(1)
        client.max_inflight_messages_set(1)
        username, password = self.config.mqtt_credentials()
        if username:
            client.username_pw_set(username, password)
        if self.config.mqtt_tls:
            context = ssl.create_default_context(cafile=self.config.mqtt_ca_file)
            context.minimum_version = ssl.TLSVersion.TLSv1_2
            client.tls_set_context(context)
        session = _Session(self._generation, client)
        client.user_data_set(session)
        client.on_connect = self._on_connect
        client.on_disconnect = self._on_disconnect
        client.on_subscribe = self._on_subscribe
        client.on_message = self._on_message
        client.on_publish = self._on_publish
        will = self.offline_envelope()
        route = route_for(will)
        client.will_set(
            route.topic, json.dumps(will.to_dict()), qos=route.qos, retain=route.retained
        )
        return session

    def _network_worker(self) -> None:
        delay = self.config.mqtt_reconnect_min_s
        while not self._stop.is_set() and not self._fatal.is_set():
            session: _Session | None = None
            try:
                session = self._new_session()
                self._session = session
                properties = Properties(PacketTypes.CONNECT)
                properties.SessionExpiryInterval = self.config.mqtt_session_expiry_s
                properties.ReceiveMaximum = self.config.mqtt_inbound_queue_size
                properties.MaximumPacketSize = self.config.mqtt_max_payload_bytes + 4096
                session.client.connect(
                    self.config.mqtt_host,
                    self.config.mqtt_port,
                    self.config.mqtt_keepalive_s,
                    clean_start=False,
                    properties=properties,
                )
                deadline = time.monotonic() + self.config.mqtt_connect_timeout_s
                while not self._stop.is_set() and not session.recycle.is_set():
                    if session.client.loop(timeout=0.1) != mqtt.MQTT_ERR_SUCCESS:
                        break
                    if not session.subscribed.is_set() and time.monotonic() > deadline:
                        self.last_error = "MQTT_SUBACK_TIMEOUT"
                        break
                    if session.ready.is_set():
                        delay = self.config.mqtt_reconnect_min_s
            except Exception as exc:
                # Never include payloads, passwords, certificates or broker-supplied reason text.
                self.last_error = "MQTT_CONNECT_FAILED:" + type(exc).__name__
                LOGGER.warning("MQTT connection failed (%s)", type(exc).__name__)
            finally:
                if session:
                    session.ready.clear()
                    session.recycle.set()
                    with session.puback:
                        session.puback.notify_all()
                    try:
                        session.client.disconnect()
                        session.client.loop(timeout=0.05)
                    except Exception:
                        LOGGER.warning("MQTT transport cleanup failed")
            if self._stop.wait(delay):
                break
            delay = min(delay * 2, self.config.mqtt_reconnect_max_s)

    def _on_connect(
        self, client: Any, session: _Session, flags: Any, reason: Any, properties: Any
    ) -> None:
        if self._stop.is_set() or session is not self._session:
            return
        if reason.is_failure:
            self.last_error = f"MQTT_CONNACK_REJECTED:{reason.value}"
            self._fatal.set()
            session.recycle.set()
            return
        result, mid = client.subscribe(
            command_topic(self.config.agent_id or ""),
            options=SubscribeOptions(
                qos=definition("MissionCommand")["qos"], retainAsPublished=True, retainHandling=0
            ),
        )
        if result != mqtt.MQTT_ERR_SUCCESS:
            self.last_error = "MQTT_SUBSCRIBE_FAILED"
            session.recycle.set()
        else:
            session.subscription_mid = mid

    def _on_subscribe(
        self, client: Any, session: _Session, mid: int, reasons: Any, properties: Any
    ) -> None:
        if session is not self._session or mid != session.subscription_mid:
            return
        if (
            len(reasons) != 1
            or reasons[0].is_failure
            or reasons[0].value != definition("MissionCommand")["qos"]
        ):
            self.last_error = "MQTT_SUBACK_REJECTED_OR_DOWNGRADED"
            self._fatal.set()
            session.recycle.set()
            return
        session.subscribed.set()

    def _on_disconnect(
        self, client: Any, session: _Session, flags: Any, reason: Any, properties: Any
    ) -> None:
        session.ready.clear()
        session.recycle.set()
        with session.puback:
            session.puback.notify_all()

    def _on_publish(
        self, client: Any, session: _Session, mid: int, reason: Any, properties: Any
    ) -> None:
        with session.puback:
            session.results[mid] = reason.value
            if len(session.results) > 32:
                session.results.pop(next(iter(session.results)))
            session.puback.notify_all()

    def _on_message(self, client: Any, session: _Session, message: Any) -> None:
        if self._stop.is_set() or session is not self._session or session.recycle.is_set():
            return
        if (
            message.topic != command_topic(self.config.agent_id or "")
            or message.retain
            or message.qos != 1
            or len(message.payload) > self.config.mqtt_max_payload_bytes
        ):
            self.metrics["invalid_transport_message"] += 1
            client.ack(message.mid, message.qos)
            return
        try:
            self._queue.put_nowait((session, message))
        except queue.Full:
            self.metrics["inbound_queue_full"] += 1
            session.ready.clear()
            session.recycle.set()  # No PUBACK: persistent broker session redelivers later.

    def _receive_worker(self) -> None:
        notified = 0
        while not self._stop.is_set():
            session = self._session
            if (
                session
                and session.subscribed.is_set()
                and not session.recycle.is_set()
                and session.generation != notified
            ):
                try:
                    if self._on_connected:
                        self._on_connected()
                    notified = session.generation
                    if not session.recycle.is_set() and not self._stop.is_set():
                        session.ready.set()
                        self._started.set()
                except Exception:
                    self.last_error = "MQTT_RECONNECT_SNAPSHOT_FAILED"
                    session.recycle.set()
            if not self.is_connected:
                self._stop.wait(0.02)
                continue
            try:
                origin, message = self._queue.get(timeout=0.05)
            except queue.Empty:
                continue
            try:
                if origin is not self._session or origin.recycle.is_set() or self._stop.is_set():
                    continue
                try:
                    envelope = decode_command(
                        message.payload,
                        agent_id=self.config.agent_id or "",
                        drone_id=self.config.drone_id or "",
                    )
                except (ValueError, TypeError, UnicodeError, RecursionError):
                    self.metrics["malformed_message"] += 1
                    origin.client.ack(message.mid, message.qos)
                    continue
                try:
                    if self._handler is None:
                        continue
                    self._handler(
                        envelope
                    )  # Return means the durable receive transaction committed.
                except AgentError as exc:
                    if exc.error_code not in {"MESSAGE_ID_CONFLICT", "COMMAND_ID_CONFLICT"}:
                        raise
                    self.metrics["identifier_conflict"] += 1
                if (
                    origin is self._session
                    and not origin.recycle.is_set()
                    and not self._stop.is_set()
                ):
                    if origin.client.ack(message.mid, message.qos) == mqtt.MQTT_ERR_SUCCESS:
                        self.metrics["durable_inbound_ack"] += 1
                    else:
                        origin.recycle.set()
            except Exception:
                self.metrics["inbound_persistence_failed"] += 1
                origin.ready.clear()
                origin.recycle.set()  # Never confirm a command when persistence/handler failed.
            finally:
                self._queue.task_done()

    def publish(self, envelope: MessageEnvelope) -> bool:
        route = validate_outbound(envelope, self.config.agent_id or "", self.config.drone_id or "")
        with self._publish_lock:
            session = self._session
            if not self.is_connected or session is None:
                return False
            if (
                envelope.message_type != "AgentHeartbeat"
                and not session.snapshot_confirmed.is_set()
            ):
                return False
            properties = Properties(PacketTypes.PUBLISH)
            if route.retained or route.qos == 0:
                remaining_s = remaining_lifetime(envelope, self.config.mqtt_status_expiry_s)
                if remaining_s <= 0:
                    self.metrics["expired_publish_blocked"] += 1
                    return False
                properties.MessageExpiryInterval = max(1, int(remaining_s))
            with session.puback:
                info = session.client.publish(
                    route.topic,
                    json.dumps(envelope.to_dict(), allow_nan=False),
                    qos=route.qos,
                    retain=route.retained,
                    properties=properties,
                )
                if info.rc != mqtt.MQTT_ERR_SUCCESS:
                    session.recycle.set()
                    return False
                deadline = time.monotonic() + self.config.mqtt_puback_timeout_s
                while (
                    info.mid not in session.results
                    and not session.recycle.is_set()
                    and not self._stop.is_set()
                ):
                    remaining = deadline - time.monotonic()
                    if remaining <= 0:
                        break
                    session.puback.wait(min(remaining, 0.1))
                reason = session.results.pop(info.mid, None)
            success = reason is not None and reason < 128 and not session.recycle.is_set()
            if success:
                if envelope.message_type == "AgentHeartbeat":
                    session.snapshot_confirmed.set()
                self.metrics[
                    "puback_success" if route.qos == 1 else "qos0_local_send_complete"
                ] += 1
            else:
                self.metrics["publish_unconfirmed"] += 1
                session.ready.clear()
                session.recycle.set()
            return success
