"""REAL HTTP + MySQL + EMQX + existing AgentCore; isolated simulation-only identities."""
from __future__ import annotations

import argparse
import base64
import json
import sys
import threading
import time
import uuid
import urllib.request
import urllib.error
from urllib.parse import urlparse
from dataclasses import replace
from datetime import datetime, timedelta, timezone
from pathlib import Path
from contextlib import contextmanager

from local import ROOT, SERVER, LOCAL, account_username, app_env, db, register, seed, settings, start

sys.path.insert(0, str(ROOT / "agent/scripts"))
from mqtt_test_proxy import Proxy
from cloudwing_agent.config import AgentConfig
from cloudwing_agent.core import AgentCore
from cloudwing_agent.flight import SimulatedFlightController
from cloudwing_agent.generated.domain_models import MessageEnvelope
from cloudwing_agent.communication.mqtt_client import MqttCommunicationClient
from paho.mqtt import client as mqtt
from paho.mqtt.packettypes import PacketTypes
from paho.mqtt.properties import Properties
from jsonschema import Draft202012Validator, FormatChecker


def wait(predicate, seconds=30):
    deadline = time.monotonic() + seconds
    last = None
    while time.monotonic() < deadline:
        last = predicate()
        if last:
            return last
        time.sleep(.1)
    raise AssertionError(f"condition timeout after {seconds}s; last={last}")


class Http:
    def __init__(self, url, config):
        self.url, self.config = url, config
        self.tokens = {}
        self.bundle = json.loads((ROOT / "contracts/openapi/generated/cloudwing-apifox.json").read_text(encoding="utf-8"))
        self.calls = []

    def call(self, method, path, body=None, role="operator", expected=200, key=None):
        headers = {"Content-Type": "application/json"}
        if role in self.tokens:
            headers["Authorization"] = "Bearer " + self.tokens[role]
        if key:
            headers["Idempotency-Key"] = key
        req = urllib.request.Request(self.url + "/api/v1" + path, data=json.dumps(body).encode() if body is not None else None, headers=headers, method=method)
        try:
            response = urllib.request.urlopen(req, timeout=8)
        except urllib.error.HTTPError as error:
            response = error
        raw = response.read().decode()
        result = json.loads(raw)
        self.calls.append(dict(method=method, path=path, status=response.code))
        self.calls[-1].update({key: result[key] for key in ("order_id", "mission_id", "command_id") if isinstance(result, dict) and key in result})
        assert response.code == expected, (method, path, response.code, result)
        assert response.headers.get("X-Request-Id")
        if expected in (201, 202):
            assert response.headers.get("Location", "").startswith("/api/v1/")
        if expected >= 400:
            self.validate(result, {"$ref": "#/components/schemas/ErrorResponse"})
        return result

    def validate(self, result, schema):
        Draft202012Validator({**schema, "components": self.bundle["components"]}, format_checker=FormatChecker()).validate(result)

    def login(self, role):
        payload = {"username": account_username(self.config, role), "password": self.config["accounts"][role]}
        if role in ("user", "other"):
            payload["sms_code"] = "1234"
        else:
            if not sys.stdin.isatty():
                raise RuntimeError("Operator/admin login now requires a real image captcha. Run this delivery smoke interactively; automated authentication coverage is in BackendIT.")
            challenge = self.call("GET", "/auth/captcha", role=None)
            image = ROOT / "tmp/server" / ("captcha-" + challenge["captcha_id"] + ".png")
            image.parent.mkdir(parents=True, exist_ok=True)
            image.write_bytes(base64.b64decode(challenge["image_data_url"].split(",", 1)[1], validate=True))
            print("Login captcha image:", image)
            payload.update(captcha_id=challenge["captcha_id"], captcha_code=input("Enter " + role + " image code: ").strip())
        body = self.call("POST", "/auth/login", payload, role=None)
        self.validate(body, {"$ref": "#/components/schemas/LoginResponse"})
        self.tokens[role] = body["access_token"]

    def order(self):
        stations = self.call("GET", "/stations", role="user")
        nodes = self.call("GET", "/nodes", role="user")
        return self.call("POST", "/orders", dict(station_id=stations["items"][0]["station_id"], node_id=nodes["items"][0]["node_id"],
                         recipient_name="Simulation recipient", recipient_phone="00000000000", package_name="Simulation package",
                         package_type="SIMULATION", package_quantity=1, package_weight_kg=.1), role="user", expected=201, key=str(uuid.uuid4()))

    def mission(self, config):
        order = self.order()
        order = self.call("POST", f"/orders/{order['order_id']}/confirm", dict(reason="Integration", expected_version=order["version"]), key=str(uuid.uuid4()))
        return self.call("POST", "/missions", dict(order_id=order["order_id"], drone_id=config.drone_id, agent_id=config.agent_id, expected_order_version=order["version"]), expected=201, key=str(uuid.uuid4()))

    def begin(self, mission):
        key = str(uuid.uuid4())
        body = dict(reason="Explicit simulated delivery", expected_version=mission["version"])
        command = self.call("POST", f"/missions/{mission['mission_id']}/start", body, expected=202, key=key)
        self.validate(command, {"$ref": "#/components/schemas/CommandSummary"})
        return command, key, body


class ControlledSimulation(SimulatedFlightController):
    def __init__(self, pause=None):
        super().__init__(allow_actuation=True, delay_ms=350)
        self.pause = pause
        self.entered = threading.Event()
        self.resume = threading.Event()
        self.calls = []

    def _apply_outcome(self, action, raw_command=None):
        self.calls.append(action)
        if action == self.pause:
            self.entered.set()
            if not self.resume.wait(30):
                raise RuntimeError("isolated test pause timed out")
        return super()._apply_outcome(action, raw_command)


class Observer:
    def __init__(self, config):
        self.messages = []
        self.ready = threading.Event()
        self.client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id="cw-observer-" + uuid.uuid4().hex, protocol=mqtt.MQTTv5)
        username, password = config.mqtt_credentials()
        if username:
            self.client.username_pw_set(username, password)
        def connected(client, userdata, flags, reason, props):
            assert not reason.is_failure
            client.subscribe([(f"cloudwing/agents/{config.agent_id}/command-acks", 1)])
        self.client.on_connect = connected
        self.client.on_subscribe = lambda *args: self.ready.set()
        self.client.on_message = lambda client, userdata, message: self.messages.append(json.loads(message.payload)) if message.payload else None
        self.client.connect("127.0.0.1", 1883, 20, clean_start=True)
        self.client.loop_start()
        assert self.ready.wait(5)

    def publish(self, topic, body, retained=False):
        payload = json.dumps(body) if not isinstance(body, bytes) else body
        result = self.client.publish(topic, payload, qos=1, retain=retained)
        result.wait_for_publish(5)
        assert result.is_published()

    def cleanup(self, config):
        for topic in (f"cloudwing/agents/{config.agent_id}/heartbeat", f"cloudwing/agents/{config.agent_id}/health", f"cloudwing/drones/{config.drone_id}/telemetry"):
            self.publish(topic, b"", True)
        cleaner = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id=config.mqtt_client_id, protocol=mqtt.MQTTv5)
        username, password = config.mqtt_credentials()
        if username:
            cleaner.username_pw_set(username, password)
        props = Properties(PacketTypes.CONNECT)
        props.SessionExpiryInterval = 0
        ready = threading.Event()
        cleaner.on_connect = lambda *args: ready.set()
        cleaner.connect("127.0.0.1", 1883, 10, clean_start=True, properties=props)
        cleaner.loop_start()
        assert ready.wait(5)
        cleaner.disconnect()
        cleaner.loop_stop()
        self.client.disconnect()
        self.client.loop_stop()


def clear_server_session(client_id):
    """Clear only a test server session after its owning Java process has exited."""
    import os
    ready = threading.Event()
    failures = []
    client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id=client_id, protocol=mqtt.MQTTv5)
    username, password = os.environ.get("CLOUDWING_MQTT_USERNAME"), os.environ.get("CLOUDWING_MQTT_PASSWORD")
    if username:
        client.username_pw_set(username, password)
    def connected(client, userdata, flags, reason, props):
        if reason.is_failure:
            failures.append(reason.value)
        ready.set()
    client.on_connect = connected
    props = Properties(PacketTypes.CONNECT)
    props.SessionExpiryInterval = 0
    client.connect("127.0.0.1", 1883, 10, clean_start=True, properties=props)
    client.loop_start()
    try:
        assert ready.wait(5) and not failures, "test server MQTT session cleanup failed"
    finally:
        client.disconnect()
        client.loop_stop()


@contextmanager
def stack(config, http, run_dir, name, pause=None, proxy=False):
    token = uuid.uuid4().hex
    agent_id, drone_id = "BACKEND-TEST-A-" + token, "BACKEND-TEST-D-" + token
    version = "backend-test-" + token[:12]
    with db(config, migration=True) as conn, conn.cursor() as cur:
        register(cur, agent_id, drone_id, version)
    forwarding = Proxy(0) if proxy else None
    thread = None
    if forwarding:
        thread = threading.Thread(target=forwarding.serve_forever)
        thread.start()
    cfg = AgentConfig(run_mode="simulation", communication_type="mqtt", agent_id=agent_id, drone_id=drone_id,
                      config_version=version, local_event_store_path=str(run_dir / f"{name}.sqlite3"),
                      allow_actuation=True, simulation_takeoff_altitude_m=8.0, mqtt_host="127.0.0.1",
                      mqtt_port=forwarding.server_address[1] if forwarding else 1883, mqtt_client_id="cw-backend-agent-" + token,
                      mqtt_tls=False, mqtt_local_development=True, mqtt_session_expiry_s=60,
                      heartbeat_interval_s=.3, health_interval_s=.4, telemetry_interval_s=.2,
                      mqtt_reconnect_min_s=.2, mqtt_reconnect_max_s=.5)
    flight = ControlledSimulation(pause)
    core = AgentCore(cfg, flight=flight)
    observer = Observer(cfg)
    try:
        core.start()
        wait(lambda: any(a["agent_id"] == agent_id and a["can_assign"] for a in http.call("GET", "/agents?page_size=100")["items"]))
        yield core, flight, observer, forwarding
    finally:
        flight.resume.set()
        core.stop()
        if forwarding:
            forwarding.go_offline()
            forwarding.shutdown()
            forwarding.server_close()
            thread.join()
        observer.cleanup(cfg)


def query(config, sql, params):
    with db(config) as conn, conn.cursor() as cur:
        cur.execute(sql, params)
        return cur.fetchall()


def envelope_for(config, command):
    return json.loads(query(config, "SELECT envelope_json FROM command_outbox WHERE command_id=%s", (command["command_id"],))[0][0])


def completed(http, mission):
    return http.call("GET", f"/orders/{mission['order_id']}", role="user")["status"] == "COMPLETED"


def happy(config, http, run_dir):
    with stack(config, http, run_dir, "happy") as (core, flight, peer, _):
        mission = http.mission(core.config)
        assert flight.calls == []
        command, key, body = http.begin(mission)
        wait(lambda: completed(http, mission))
        wait(lambda: http.call("GET", f"/commands/{command['command_id']}")["status"] == "SUCCEEDED")
        assert flight.calls == ["arm", "takeoff", "goto_position", "hover", "release_payload", "return_home", "land"]
        assert flight.payload_release_count == 1
        assert flight.get_telemetry().data.relative_altitude_m == 0
        current = http.call("GET", f"/missions/{mission['mission_id']}")
        events = http.call("GET", f"/missions/{mission['mission_id']}/events?after_sequence=0&limit=100")
        http.validate(events, {"type": "array", "items": {"$ref": "#/components/schemas/MissionEvent"}})
        assert [e["sequence"] for e in events] == list(range(1, len(events) + 1))
        assert current["version"] == mission["version"] + sum(e["event_type"] == "STATE_CHANGED" for e in events)
        track = http.call("GET", f"/missions/{mission['mission_id']}/track")
        http.validate(track, {"type": "array", "items": {"$ref": "#/components/schemas/TrackPoint"}})
        assert track
        replay = http.call("POST", f"/missions/{mission['mission_id']}/start", body, expected=202, key=key)
        assert replay == command
        original = envelope_for(config, command)
        peer.publish(f"cloudwing/agents/{core.config.agent_id}/commands", original)
        time.sleep(.7)
        assert flight.payload_release_count == 1
        expired = json.loads(json.dumps(original))
        expired["message_id"] = str(uuid.uuid4())
        expired["payload"]["command_id"] = str(uuid.uuid4())
        expired["payload"]["expires_at"] = (datetime.now(timezone.utc) - timedelta(seconds=10)).isoformat().replace("+00:00", "Z")
        peer.publish(f"cloudwing/agents/{core.config.agent_id}/commands", expired)
        wait(lambda: any(m["payload"]["command_id"] == expired["payload"]["command_id"] and m["payload"].get("error_code") == "COMMAND_EXPIRED" for m in peer.messages))
        assert flight.payload_release_count == 1
        http.call("GET", f"/orders/{mission['order_id']}", role="other", expected=404)
        http.call("POST", f"/missions/{mission['mission_id']}/abort", body, role="admin", expected=403, key=str(uuid.uuid4()))
        facts = query(config, "SELECT status,evidence_type FROM delivery_event WHERE mission_id=%s", (mission["mission_id"],))
        assert len(facts) == 1 and facts[0][0] == "SUCCESS"
        return dict(mission_id=mission["mission_id"], order_id=mission["order_id"], command_id=command["command_id"],
                    agent_id=core.config.agent_id, calls=flight.calls, releases=1, event_count=len(events), version=current["version"],
                    track_count=len(track), mysql_delivery_facts=facts, sqlite=str(core.config.event_store_file()))


def disconnect(config, http, run_dir):
    with stack(config, http, run_dir, "disconnect", pause="arm", proxy=True) as (core, flight, peer, proxy):
        mission = http.mission(core.config)
        command, _, _ = http.begin(mission)
        assert flight.entered.wait(5)
        proxy.go_offline()
        wait(lambda: not core.communication.is_connected)
        flight.resume.set()
        core.wait_idle(15)
        pending = core.store.pending_outbox()
        assert pending
        ids = [m.message_id for _, m in pending]
        proxy.online.set()
        wait(lambda: completed(http, mission), 30)
        wait(lambda: not core.store.pending_outbox())
        found = query(config, "SELECT message_id FROM message_inbox WHERE agent_id=%s", (core.config.agent_id,))
        assert set(ids).issubset({row[0] for row in found})
        assert flight.payload_release_count == 1
        return dict(mission_id=mission["mission_id"], pending_count=len(ids), original_message_ids_preserved=True, releases=1)


def abort_restart(config, http, run_dir):
    with stack(config, http, run_dir, "abort-restart", pause="return_home") as (core, flight, peer, _):
        mission = http.mission(core.config)
        command, _, _ = http.begin(mission)
        assert flight.entered.wait(15)
        current = wait(lambda: (m if (m := http.call("GET", f"/missions/{mission['mission_id']}"))["status"] == "RETURN_HOME" else None))
        aborted = http.call("POST", f"/missions/{mission['mission_id']}/abort", dict(reason="Isolated simulated abort", expected_version=current["version"]), expected=202, key=str(uuid.uuid4()))
        wait(lambda: any(m["payload"]["command_id"] == aborted["command_id"] and m["payload"]["status"] == "ACKNOWLEDGED" for m in peer.messages))
        flight.resume.set()
        wait(lambda: http.call("GET", f"/commands/{aborted['command_id']}")["status"] == "SUCCEEDED")
        wait(lambda: http.call("GET", f"/missions/{mission['mission_id']}")["status"] == "FAILED")
        assert http.call("GET", f"/orders/{mission['order_id']}")["status"] == "DELIVERED"
        assert flight.payload_release_count == 1
        original = envelope_for(config, command)
        core.stop()
        fresh_flight = ControlledSimulation()
        recovered = AgentCore(core.config, flight=fresh_flight)
        recovered.start()
        try:
            peer.publish(f"cloudwing/agents/{core.config.agent_id}/commands", original)
            time.sleep(1)
            assert fresh_flight.calls == []
            assert recovered.store.delivery_attempt(mission["mission_id"])["outcome"] == "SUCCESS"
            assert recovered.store.reconciliation_required(mission["mission_id"])
            assert query(config, "SELECT active_drone_key,is_reconciliation_required FROM mission WHERE mission_id=%s", (mission["mission_id"],))[0] == (core.config.drone_id, 1)
        finally:
            recovered.stop()
        return dict(mission_id=mission["mission_id"], abort_command_id=aborted["command_id"],
                    delivered_preserved=True, recovery_actions=0, occupied_for_reconciliation=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--database", default="cloudwing_test_backend")
    parser.add_argument("--base-url")
    args = parser.parse_args()
    if not args.database.startswith("cloudwing_test_"):
        raise SystemExit("Fault tests require an isolated test schema")
    config = settings(args.database)
    seed(config)
    run_id = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ") + "-" + uuid.uuid4().hex[:8]
    run_dir = SERVER / "target/integration" / run_id
    run_dir.mkdir(parents=True)
    process = None
    http = None
    server_client_id = "cw-it-server-" + uuid.uuid4().hex
    evidence = dict(run_id=run_id, scope="REAL_HTTP_MYSQL_EMQX_EXISTING_AGENT_SIMULATION_ONLY", database=args.database,
                    server_client_id=server_client_id, passed=False, scenarios={})
    try:
        if args.base_url:
            parsed = urlparse(args.base_url)
            if parsed.scheme != "http" or parsed.hostname not in ("127.0.0.1", "::1") or parsed.username:
                raise ValueError("Integration HTTP must use a literal loopback URL")
            url = args.base_url
        else:
            process, runtime = start(config, mqtt_client_id=server_client_id)
            url = runtime["base_url"]
        http = Http(url, config)
        for role in ("user", "operator", "admin", "other"):
            http.login(role)
        for name, scenario in (("happy_duplicate_expired_security", happy), ("disconnect_same_id_outbox", disconnect), ("abort_delivered_restart", abort_restart)):
            evidence["scenarios"][name] = scenario(config, http, run_dir)
            print("[PASS REAL EMQX]", name)
        evidence["http_calls"] = http.calls
        evidence["passed"] = True
    finally:
        if http is not None:
            evidence["http_calls"] = http.calls
        try:
            if process:
                process.terminate()
                process.wait(timeout=20)
                evidence["own_backend_stopped"] = True
                clear_server_session(server_client_id)
                evidence["server_session_cleared"] = True
        except Exception:
            evidence["passed"] = False
            raise
        finally:
            evidence["broker_configuration_untouched"] = True
            (run_dir / "evidence.json").write_text(json.dumps(evidence, indent=2), encoding="utf-8")
            print("Evidence:", run_dir / "evidence.json")
    print("[GREEN] REAL HTTP + MySQL + EMQX + existing Python Agent simulation")


if __name__ == "__main__":
    main()
