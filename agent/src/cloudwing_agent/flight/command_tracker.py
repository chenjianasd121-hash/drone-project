"""Thread-safe COMMAND_ACK correlation by command and real MAVLink source."""

from __future__ import annotations

import threading
import time
from dataclasses import dataclass, field
from typing import Any

from .models import utc_now


class CommandAlreadyPendingError(RuntimeError):
    """MAVLink COMMAND_ACK has no request id, so duplicate in-flight commands are ambiguous."""


@dataclass(slots=True)
class CommandAckRecord:
    command_id: int
    source_system: int
    source_component: int
    result: int
    progress: int | None
    result_param2: int | None
    target_system: int | None
    target_component: int | None
    received_monotonic: float = field(default_factory=time.monotonic)
    received_at: str = field(default_factory=utc_now)


@dataclass(slots=True)
class _PendingCommand:
    event: threading.Event = field(default_factory=threading.Event)
    ack: CommandAckRecord | None = None


class CommandTracker:
    def __init__(self) -> None:
        self._pending: dict[tuple[int, int, int], _PendingCommand] = {}
        self._lock = threading.Lock()

    def begin(self, command_id: int, source_system: int, source_component: int) -> None:
        key = (command_id, source_system, source_component)
        with self._lock:
            if key in self._pending:
                raise CommandAlreadyPendingError(
                    f"command {command_id} from {source_system}/{source_component} "
                    "is already pending"
                )
            self._pending[key] = _PendingCommand()

    def resolve(self, message: Any) -> bool:
        command_id = int(message.command)
        source_system = int(message.get_srcSystem())
        source_component = int(message.get_srcComponent())
        key = (command_id, source_system, source_component)
        with self._lock:
            pending = self._pending.get(key)
            if pending is None:
                return False
            pending.ack = CommandAckRecord(
                command_id=command_id,
                source_system=source_system,
                source_component=source_component,
                result=int(message.result),
                progress=self._optional_int(message, "progress", 255),
                result_param2=self._optional_int(message, "result_param2", 0),
                target_system=self._optional_int(message, "target_system", 0),
                target_component=self._optional_int(message, "target_component", 0),
            )
            pending.event.set()
            return True

    def wait(
        self,
        command_id: int,
        source_system: int,
        source_component: int,
        timeout_s: float,
    ) -> CommandAckRecord | None:
        key = (command_id, source_system, source_component)
        with self._lock:
            pending = self._pending.get(key)
        if pending is None:
            raise KeyError(
                f"command {command_id} from {source_system}/{source_component} is not pending"
            )
        pending.event.wait(timeout_s)
        with self._lock:
            final = self._pending.pop(key, None)
        return final.ack if final else None

    def cancel(self, command_id: int, source_system: int, source_component: int) -> None:
        key = (command_id, source_system, source_component)
        with self._lock:
            pending = self._pending.pop(key, None)
        if pending is not None:
            pending.event.set()

    def cancel_all(self) -> None:
        with self._lock:
            pending = list(self._pending.values())
            self._pending.clear()
        for item in pending:
            item.event.set()

    @staticmethod
    def _optional_int(message: Any, name: str, unknown: int) -> int | None:
        value = getattr(message, name, unknown)
        return None if value == unknown else int(value)
