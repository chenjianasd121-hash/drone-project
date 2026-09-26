"""Composition root; only this layer knows which communication and flight adapters are used."""

from __future__ import annotations

import logging
import threading
import time
from datetime import datetime, timedelta, timezone

from cloudwing_agent import __version__
from cloudwing_agent.communication import CommunicationClient, LocalCommunicationClient
from cloudwing_agent.communication.routing import remaining_lifetime
from cloudwing_agent.config import AgentConfig, ConfigurationError
from cloudwing_agent.delivery import DeliveryService
from cloudwing_agent.flight import OperationStatus, SimulatedFlightController
from cloudwing_agent.generated.domain_models import (
    AgentHeartbeat,
    AgentStatus,
    CommandAck,
    HealthPayload,
    MessageEnvelope,
)
from cloudwing_agent.mission.manager import MissionManager
from cloudwing_agent.mission.state_machine import AgentError
from cloudwing_agent.storage import LocalEventStore
from cloudwing_agent.storage.lease import RuntimeLease

LOGGER = logging.getLogger(__name__)


class AgentCore:
    def __init__(
        self,
        config: AgentConfig,
        communication: CommunicationClient | None = None,
        flight: SimulatedFlightController | None = None,
    ) -> None:
        config.validate_core()
        if flight is not None and not isinstance(flight, SimulatedFlightController):
            raise ConfigurationError("AgentCore only permits SimulatedFlightController")
        self.config = config
        self.communication = (
            communication if communication is not None else self._create_communication(config)
        )
        self.flight = (
            flight
            if flight is not None
            else SimulatedFlightController(
                allow_actuation=config.allow_actuation,
                delay_ms=config.simulation_action_delay_ms,
            )
        )
        self._lifecycle = threading.RLock()
        self._routing = threading.RLock()
        self._publishing = threading.RLock()
        self._draining = threading.RLock()
        self._lease = RuntimeLease(config.event_store_file())
        self._running = False
        self._accepting = False
        self._background = self.communication.background_delivery
        self._report_stop = threading.Event()
        self._sender_stop = threading.Event()
        self._send_wakeup = threading.Event()
        self._background_threads: list[threading.Thread] = []
        self.store: LocalEventStore
        self.manager: MissionManager
        self.delivery: DeliveryService

    @staticmethod
    def _create_communication(config: AgentConfig) -> CommunicationClient:
        if config.communication_type == "mqtt":
            from cloudwing_agent.communication.mqtt_client import MqttCommunicationClient

            return MqttCommunicationClient(config)
        return LocalCommunicationClient()

    def start(self) -> None:
        with self._lifecycle:
            if self._running:
                return
            self._lease.acquire()
            opened = False
            manager_created = False
            try:
                assert self.config.agent_id and self.config.drone_id
                self.store = LocalEventStore(
                    self.config.event_store_file(),
                    agent_id=self.config.agent_id,
                    drone_id=self.config.drone_id,
                    coalesce_status=self._background,
                )
                opened = True
                self.store.recover()
                result = self.flight.connect()
                if result.status != OperationStatus.SUCCESS:
                    raise AgentError("FLIGHT_CONNECTION_FAILED", result.message)
                self.delivery = DeliveryService(self.store, self.flight)
                self.manager = MissionManager(
                    self.config, self.store, self.flight, self.delivery, self._on_update
                )
                manager_created = True
                self._running = True
                self._accepting = True
                self.communication.start(self._handle, self._on_connected)
                if self._background:
                    self._report_stop.clear()
                    self._sender_stop.clear()
                    self._background_threads = [
                        threading.Thread(target=self._send_loop, name="cloudwing-outbox-sender"),
                        threading.Thread(
                            target=self._report_loop, name="cloudwing-status-reporter"
                        ),
                    ]
                    for thread in self._background_threads:
                        thread.start()
            except BaseException:
                self._accepting = False
                self._running = False
                try:
                    self._stop_background()
                    if manager_created:
                        self.manager.stop()
                finally:
                    try:
                        self.communication.stop()
                    finally:
                        try:
                            self.flight.disconnect()
                        finally:
                            if opened:
                                self.store.close()
                            self._lease.close()
                raise

    def _handle(self, envelope: MessageEnvelope) -> CommandAck:
        with self._routing:
            if not self._accepting:
                raise AgentError("AGENT_NOT_RUNNING", "Agent is not accepting commands")
            result = self.manager.handle(envelope)
            if self._background:
                self._send_wakeup.set()
            else:
                self.flush_outbox()
            return result

    def _on_connected(self) -> None:
        if not self._background:
            self._on_update()
            return
        with self._publishing:
            if not self._running or not self._accepting:
                return
            self.store.clear_latest()
            self._publish_status()
            self._report_telemetry()
            self._send_wakeup.set()

    def _on_update(self) -> None:
        with self._publishing:
            self._report_telemetry()
            self._publish_status()

    def _publish_status(
        self, *, heartbeat: bool = True, health: bool = True, offline: bool = False
    ) -> None:
        if not self._running:
            return
        active = self.store.active_mission_id()
        now = datetime.now(timezone.utc)
        modules = {
            "is_simulated": True,
            "flight_connected": self.flight.is_connected(),
            "missions": self.manager.status_snapshots(),
            "is_online": not offline,
            "valid_until": (
                now + timedelta(seconds=0 if offline else self.config.mqtt_status_expiry_s)
            )
            .isoformat()
            .replace("+00:00", "Z"),
        }
        status = AgentHeartbeat(
            agent_version=__version__,
            agent_status=(
                AgentStatus.OFFLINE
                if offline
                else AgentStatus.BUSY
                if active
                else AgentStatus.ONLINE
            ),
            active_mission_id=active,
            modules=modules,
        )
        if heartbeat:
            self.store.enqueue("AgentHeartbeat", status.to_dict())
        if health:
            self.store.enqueue(
                "HealthPayload", HealthPayload(modules=modules, is_simulated=True).to_dict()
            )
        if self._background:
            self._send_wakeup.set()
        else:
            self.flush_outbox()

    def _report_telemetry(self) -> None:
        snapshot, context = self.manager.telemetry()
        self.store.enqueue("TelemetryPayload", snapshot.data.to_dict(), context)

    def _report_loop(self) -> None:
        heartbeat_due = health_due = telemetry_due = 0.0
        while not self._report_stop.wait(0.05):
            try:
                now = time.monotonic()
                with self._publishing:
                    if now >= heartbeat_due or now >= health_due:
                        self._publish_status(
                            heartbeat=now >= heartbeat_due,
                            health=now >= health_due,
                        )
                        if now >= heartbeat_due:
                            heartbeat_due = now + self.config.heartbeat_interval_s
                        if now >= health_due:
                            health_due = now + self.config.health_interval_s
                    if now >= telemetry_due:
                        self._report_telemetry()
                        telemetry_due = now + self.config.telemetry_interval_s
                self._send_wakeup.set()
            except Exception:
                LOGGER.exception("periodic reporting failed; no business action is replayed")

    def _send_loop(self) -> None:
        while not self._sender_stop.is_set():
            self._send_wakeup.wait(0.2)
            self._send_wakeup.clear()
            try:
                self.flush_outbox()
            except Exception:
                LOGGER.exception("outbox send/commit failed; messages remain pending")

    def _stop_background(self) -> None:
        self._report_stop.set()
        self._sender_stop.set()
        self._send_wakeup.set()
        for thread in self._background_threads:
            if thread.ident is not None:
                thread.join(self.config.mqtt_puback_timeout_s + 3)
        if any(t.is_alive() for t in self._background_threads):
            raise RuntimeError("Agent background thread did not stop")
        self._background_threads = []

    def flush_outbox(self, *, stopping: bool = False) -> None:
        with self._draining:
            if not self._running:
                return
            if self._background:
                for envelope in self.store.latest_outbox():
                    if self._sender_stop.is_set() and not stopping:
                        return
                    if not self.store.is_current_latest(envelope.message_id):
                        continue
                    if remaining_lifetime(envelope, self.config.mqtt_status_expiry_s) <= 0:
                        self.store.discard_latest(envelope.message_id)
                        continue
                    if not self.communication.publish(envelope):
                        return
                    self.store.mark_latest_published(envelope.message_id)
            for outbox_id, envelope in self.store.pending_outbox():
                if self._background and self._sender_stop.is_set():
                    return
                try:
                    accepted = self.communication.publish(envelope)
                except Exception:
                    LOGGER.warning("outbox publish failed; message remains pending", exc_info=True)
                    return
                if not accepted:
                    return
                self.store.mark_published(outbox_id)

    def wait_idle(self, timeout_s: float = 10) -> None:
        self.manager.wait_idle(timeout_s)
        self.flush_outbox()

    def stop(self) -> None:
        with self._lifecycle:
            if not self._running:
                return
            with self._routing:
                self._accepting = False
            # Never close SQLite/flight while the worker can still be using either one.
            try:
                self.manager.stop()
            finally:
                if not self.manager.worker_is_alive:
                    try:
                        if self._background:
                            self._stop_background()
                            self.store.clear_latest()
                            self._publish_status(offline=True)
                        self.flush_outbox(stopping=True)
                    finally:
                        try:
                            self.communication.stop()
                        finally:
                            try:
                                self.flight.disconnect()
                            finally:
                                with self._publishing:
                                    self._running = False
                                    self.store.close()
                                self._lease.close()
