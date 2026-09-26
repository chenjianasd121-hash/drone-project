"""Persistent MQTT Agent entry point. Never generates or starts a Mission on startup."""

from __future__ import annotations

import argparse
import logging
import os
import time
from dataclasses import replace

from cloudwing_agent.communication.mqtt_client import MqttCommunicationClient
from cloudwing_agent.communication.routing import command_topic
from cloudwing_agent.config import AgentConfig, ConfigurationError
from cloudwing_agent.core import AgentCore


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--config", required=True)
    parser.add_argument("--allow-simulated-actuation", action="store_true")
    args = parser.parse_args()
    config = AgentConfig.from_json(args.config)
    config.validate_core()
    if config.communication_type != "mqtt":
        raise ConfigurationError("MQTT entry point requires communication_type=mqtt")
    if args.allow_simulated_actuation:
        config = replace(config, allow_actuation=True)
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
    core = AgentCore(config)
    try:
        core.start()
        print(f"[SIMULATION MQTT5 READY] {config.mqtt_host}:{config.mqtt_port}", flush=True)
        print(f"commands: {command_topic(config.agent_id or '')}", flush=True)
        print(f"SQLite: {config.event_store_file()}", flush=True)
        print(f"Python PID: {os.getpid()}; waiting for external commands only", flush=True)
        while True:
            time.sleep(0.2)
            communication = core.communication
            if isinstance(communication, MqttCommunicationClient) and communication.fatal_error:
                logging.error("MQTT connection rejected: %s", communication.last_error)
                return 1
    except KeyboardInterrupt:
        return 0
    finally:
        core.stop()


if __name__ == "__main__":
    raise SystemExit(main())
