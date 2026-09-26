"""Low-level serial/UDP MAVLink connection lifecycle."""

from __future__ import annotations

import threading
from dataclasses import dataclass
from typing import Any

from pymavlink import mavutil

from cloudwing_agent.config import AgentConfig


class MavlinkConnectionError(RuntimeError):
    """Raised when the transport cannot discover a flight controller heartbeat."""


@dataclass(frozen=True, slots=True)
class HeartbeatIdentity:
    target_system: int
    target_component: int


class MavlinkConnection:
    def __init__(self, config: AgentConfig) -> None:
        self.config = config
        self.master: Any | None = None
        self._close_lock = threading.Lock()

    def open(self) -> tuple[Any, HeartbeatIdentity]:
        mavutil.set_dialect(self.config.mavlink_dialect)
        common = {
            "source_system": self.config.source_system,
            "source_component": self.config.source_component,
            "autoreconnect": True,
        }
        if self.config.connection_type == "serial":
            if not self.config.serial_port or not self.config.baud_rate:
                raise MavlinkConnectionError("serial_port and baud_rate are required")
            self.master = mavutil.mavlink_connection(
                self.config.serial_port,
                baud=self.config.baud_rate,
                **common,
            )
        else:
            self.master = mavutil.mavlink_connection(self.config.udp_endpoint, **common)
        heartbeat = self.master.wait_heartbeat(timeout=self.config.heartbeat_timeout_ms / 1000)
        if heartbeat is None:
            self.close()
            raise MavlinkConnectionError("HEARTBEAT was not received before timeout")
        identity = HeartbeatIdentity(
            target_system=heartbeat.get_srcSystem(),
            target_component=heartbeat.get_srcComponent(),
        )
        self.master.target_system = identity.target_system
        self.master.target_component = identity.target_component
        return self.master, identity

    def close(self) -> None:
        with self._close_lock:
            master, self.master = self.master, None
        if master is not None:
            master.close()
