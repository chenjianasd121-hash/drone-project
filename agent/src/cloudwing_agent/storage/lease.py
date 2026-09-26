"""OS-released process lease beside SQLite prevents concurrent AgentCore owners."""

from __future__ import annotations

import os
from importlib import import_module
from pathlib import Path
from typing import Any, BinaryIO

from cloudwing_agent.mission.state_machine import AgentError


class RuntimeLease:
    def __init__(self, database: Path) -> None:
        self.path = database.with_suffix(database.suffix + ".lock")
        self._file: BinaryIO | None = None

    def acquire(self) -> None:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        handle = self.path.open("a+b")
        try:
            if os.name == "nt":
                import msvcrt

                if self.path.stat().st_size == 0:
                    handle.write(b"0")
                    handle.flush()
                handle.seek(0)
                msvcrt.locking(handle.fileno(), msvcrt.LK_NBLCK, 1)
            else:
                fcntl: Any = import_module("fcntl")

                fcntl.flock(handle.fileno(), fcntl.LOCK_EX | fcntl.LOCK_NB)
        except OSError as exc:
            handle.close()
            raise AgentError(
                "AGENT_ALREADY_RUNNING", "SQLite already has an AgentCore owner"
            ) from exc
        self._file = handle

    def close(self) -> None:
        if self._file:
            self._file.close()
            self._file = None
