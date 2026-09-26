"""The transport delivers envelopes; business deduplication belongs to the durable store."""

from __future__ import annotations

import threading
from abc import ABC, abstractmethod
from collections.abc import Callable
from typing import Any

from cloudwing_agent.generated.domain_models import CommandAck, MessageEnvelope, MissionCommand

MessageHandler = Callable[[MessageEnvelope], CommandAck]


class CommunicationClient(ABC):
    background_delivery = False

    @abstractmethod
    def start(self, handler: MessageHandler, on_connected: Callable[[], None]) -> None:
        """Register delivery and reconnect callbacks; callbacks must not hold transport locks."""

    @abstractmethod
    def stop(self) -> None:
        """Stop delivering inbound commands."""

    @abstractmethod
    def publish(self, envelope: MessageEnvelope) -> bool:
        """Confirm transport acceptance only; False leaves the outbox message pending."""


class LocalCommunicationClient(CommunicationClient):
    def __init__(self) -> None:
        self._lock = threading.RLock()
        self._handler: MessageHandler | None = None
        self._on_connected: Callable[[], None] | None = None
        self._connected = False
        self._published: list[MessageEnvelope] = []
        self._published_ids: set[str] = set()

    @property
    def is_connected(self) -> bool:
        with self._lock:
            return self._connected

    @property
    def published(self) -> tuple[MessageEnvelope, ...]:
        with self._lock:
            return tuple(MessageEnvelope.from_dict(m.to_dict()) for m in self._published)

    def start(self, handler: MessageHandler, on_connected: Callable[[], None]) -> None:
        with self._lock:
            self._handler = handler
            self._on_connected = on_connected
        self.reconnect()

    def stop(self) -> None:
        with self._lock:
            self._connected = False
            self._handler = None
            self._on_connected = None

    def disconnect(self) -> None:
        with self._lock:
            self._connected = False

    def reconnect(self) -> None:
        with self._lock:
            if self._handler is None:
                raise RuntimeError("local communication is not started")
            self._connected = True
            callback = self._on_connected
        if callback:
            callback()

    def inject(self, envelope: MessageEnvelope | dict[str, Any]) -> CommandAck:
        value = MessageEnvelope.from_dict(
            envelope.to_dict() if isinstance(envelope, MessageEnvelope) else envelope
        )
        MissionCommand.from_dict(value.payload)
        with self._lock:
            if not self._connected or self._handler is None:
                raise ConnectionError("local communication is disconnected")
            handler = self._handler
        return handler(value)

    def publish(self, envelope: MessageEnvelope) -> bool:
        with self._lock:
            if not self._connected:
                return False
            if envelope.message_id not in self._published_ids:
                self._published.append(MessageEnvelope.from_dict(envelope.to_dict()))
                self._published_ids.add(envelope.message_id)
            return True
