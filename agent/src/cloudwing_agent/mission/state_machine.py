"""Legal transitions are generated from the shared state-machines contract."""

from __future__ import annotations

from cloudwing_agent.generated.domain_models import STATE_MACHINES


class AgentError(RuntimeError):
    def __init__(self, error_code: str, message: str) -> None:
        super().__init__(message)
        self.error_code = error_code


class StateMachine:
    def __init__(self, name: str = "MissionStatus") -> None:
        machine = STATE_MACHINES[name]
        self.initial: str = machine["initial"]
        self.terminal = frozenset(machine["terminal"])
        self.transitions = frozenset(tuple(edge) for edge in machine["transitions"])

    def require(self, previous: str, target: str) -> None:
        if (previous, target) not in self.transitions:
            raise AgentError(
                "STATE_TRANSITION_NOT_ALLOWED", f"transition {previous} -> {target} is not allowed"
            )
