"""Public entry point for the flight-boundary UDP protocol simulator."""

from cloudwing_agent.flight.mavlink_simulator import MavlinkUdpSimulator, main

__all__ = ["MavlinkUdpSimulator", "main"]


if __name__ == "__main__":
    raise SystemExit(main())
