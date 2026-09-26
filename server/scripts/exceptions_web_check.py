"""Isolated real HTTP/MySQL/browser disposal acceptance; MQTT and actuation stay off."""
import json
import os
import shutil
import subprocess
import time
import urllib.error
import urllib.request
import uuid
from datetime import datetime, timezone

from local import ROOT, SERVER, JAVA_HOME, app_env, db, environment, free_port, seed, settings


def stop(process):
    if process and process.poll() is None:
        process.terminate()
        try:
            process.wait(timeout=20)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait(timeout=10)


def main():
    config = settings("cloudwing_test_backend")
    if config["database"] != "cloudwing_test_backend":
        raise ValueError("Only the isolated test database is allowed")
    run = uuid.uuid4().hex[:12]
    agent_id, drone_id = "EX-WEB-A-" + run, "EX-WEB-D-" + run
    folder = ROOT / "web/qa/exceptions-live" / run
    folder.mkdir(parents=True)
    seed(config, agent_id, drone_id, "exception-web-v1")
    env = app_env(config)
    env.update(CLOUDWING_PORT=str(free_port()), CLOUDWING_MQTT_ENABLED="false",
               CLOUDWING_EXCEPTION_DETECTION_ENABLED="true", CLOUDWING_REGISTRATION_ENABLED="true",
               CLOUDWING_DEVELOPMENT_SMS_CODE_ENABLED="true", CLOUDWING_OPERATOR_REGISTRATION_INVITE_CODE="1234")
    origin = "http://127.0.0.1:" + env["CLOUDWING_PORT"]
    opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))

    def call(path, body=None, identity=None):
        headers = {"Content-Type": "application/json"}
        if identity:
            headers["Authorization"] = "Bearer " + identity["access_token"]
        if body is not None:
            headers["Idempotency-Key"] = str(uuid.uuid4())
        request = urllib.request.Request(origin + "/api/v1" + path,
                                         data=json.dumps(body).encode() if body is not None else None,
                                         headers=headers)
        with opener.open(request, timeout=20) as response:
            return json.load(response)

    process = None
    try:
        with (folder / "backend.log").open("w", encoding="utf-8") as log:
            process = subprocess.Popen([str(JAVA_HOME / "bin/java.exe"), "-Duser.timezone=UTC", "-jar", str(SERVER / "target/server-0.1.0.jar")],
                                       cwd=SERVER, env=env, stdout=log, stderr=subprocess.STDOUT,
                                       creationflags=subprocess.CREATE_NO_WINDOW if os.name == "nt" else 0)
            for _ in range(120):
                if process.poll() is not None:
                    raise RuntimeError("Isolated backend exited; inspect its dedicated log")
                try:
                    call("/auth/me")
                except urllib.error.HTTPError as error:
                    if error.code == 401:
                        break
                except OSError:
                    pass
                time.sleep(.5)
            else:
                raise RuntimeError("Isolated backend startup timeout")
            options = call("/auth/registration-options")
            identities = {}
            for index, role in enumerate(("USER", "OPERATOR")):
                body = dict(phone="13" + str((time.time_ns() + index) % 1000000000).zfill(9), sms_code="1234",
                            password="ExceptionTest123", display_name="异常联调" + role + "-" + run,
                            role=role, agreed=True, terms_version=options["terms_version"], privacy_version=options["privacy_version"])
                if role == "OPERATOR":
                    body.update(invitation_code="1234", station_id="SIM-STATION-1")
                identities[role] = call("/auth/register", body)
            order = call("/orders", dict(station_id="SIM-STATION-1", node_id="SIM-NODE-1", recipient_name="Isolated recipient",
                                         recipient_phone="13800000000", package_name="Exception browser test " + run,
                                         package_type="SIMULATION", package_quantity=1, package_weight_kg=.1), identities["USER"])
            order = call("/orders/" + order["order_id"] + "/confirm", dict(reason="isolated exception test", expected_version=order["version"]), identities["OPERATOR"])
            with db(config, migration=True) as conn, conn.cursor() as cur:
                cur.execute("UPDATE drone_agent SET status='ONLINE',last_heartbeat_at=UTC_TIMESTAMP(3),heartbeat_valid_until=DATE_ADD(UTC_TIMESTAMP(3),INTERVAL 60 SECOND),health_at=UTC_TIMESTAMP(3),is_healthy=TRUE WHERE agent_id=%s", (agent_id,))
            mission = call("/missions", dict(order_id=order["order_id"], drone_id=drone_id, agent_id=agent_id, expected_order_version=order["version"]), identities["OPERATOR"])
            message_id = str(uuid.uuid4())
            captured = datetime.now(timezone.utc).isoformat(timespec="milliseconds").replace("+00:00", "Z")
            payload = dict(captured_at=captured, is_simulated=True, latitude_deg=30.5, longitude_deg=114.3,
                           battery_remaining_pct=28, relative_altitude_m=0, ground_speed_m_s=0)
            envelope = dict(schema_version="1.0.0", message_id=message_id, message_type="TelemetryPayload", occurred_at=captured,
                            producer="AGENT", trace_id=run, agent_id=agent_id, drone_id=drone_id, mission_id=mission["mission_id"], payload=payload)
            # SQL transport fixture only in the isolated database. AgentService ingestion is covered by ExceptionIT.
            with db(config, migration=True) as conn, conn.cursor() as cur:
                cur.execute("INSERT INTO message_inbox(message_id,message_type,agent_id,topic,payload_hash,envelope_json,received_at) VALUES (%s,'TelemetryPayload',%s,%s,%s,%s,UTC_TIMESTAMP(3))", (message_id, agent_id, "isolated-browser-fixture", "0" * 64, json.dumps(envelope)))
                cur.execute("INSERT INTO ops_exception_telemetry(mission_id,drone_id,agent_id,message_id,payload_json,captured_at) VALUES (%s,%s,%s,%s,%s,UTC_TIMESTAMP(3))", (mission["mission_id"], drone_id, agent_id, message_id, json.dumps(payload)))
            alert = None
            for _ in range(30):
                alerts = call("/exceptions?type=LOW_BATTERY&keyword=" + mission["mission_id"], identity=identities["OPERATOR"])
                if alerts["items"]:
                    alert = alerts["items"][0]
                    break
                time.sleep(.5)
            if not alert:
                raise RuntimeError("The real backend detector did not create an exception")
            child = environment()
            child.update(EXCEPTION_TEST_API=origin, EXCEPTION_TEST_RUN=run, EXCEPTION_TEST_ID=alert["exception_id"],
                         EXCEPTION_TEST_TOKEN=identities["OPERATOR"]["access_token"], EXCEPTION_TEST_EXPIRY=identities["OPERATOR"]["expires_at"],
                         EXCEPTION_TEST_OPERATOR=identities["OPERATOR"]["display_name"], NO_PROXY="127.0.0.1,localhost", no_proxy="127.0.0.1,localhost")
            subprocess.run([shutil.which("node"), "scripts/check-exceptions-live.mjs"], cwd=ROOT / "web", env=child, check=True)
            result = call("/exceptions/" + alert["exception_id"], identity=identities["OPERATOR"])
            assert result["exception"]["status"] == "CLOSED"
            assert len(result["records"]) == 2
            assert all(r["operator_id"] == identities["OPERATOR"]["user_id"] for r in result["records"])
            with db(config) as conn, conn.cursor() as cur:
                cur.execute("SELECT COUNT(*) FROM command WHERE mission_id=%s", (mission["mission_id"],))
                assert cur.fetchone()[0] == 0, "Disposal must not create flight commands"
                cur.execute("SELECT status FROM mission WHERE mission_id=%s", (mission["mission_id"],))
                assert cur.fetchone()[0] == "ASSIGNED"
            evidence = dict(passed=True, scope="REAL_HTTP_MYSQL_BROWSER_SQL_TELEMETRY_FIXTURE_NO_MQTT_NO_AGENT", run=run,
                            exception_id=alert["exception_id"], mission_id=mission["mission_id"], order_id=order["order_id"],
                            database=config["database"], records=2, status="CLOSED", flight_commands=0)
            (folder / "result.json").write_text(json.dumps(evidence, ensure_ascii=False, indent=2), encoding="utf-8")
            print("[PASS] Real browser/HTTP/MySQL draft, disposal and closure; no flight commands")
            print("Evidence:", folder / "result.json")
    finally:
        stop(process)
        with db(config, migration=True) as conn, conn.cursor() as cur:
            cur.execute("UPDATE drone_agent SET is_enabled=FALSE WHERE agent_id=%s", (agent_id,))
            cur.execute("UPDATE drone SET is_enabled=FALSE WHERE drone_id=%s", (drone_id,))


if __name__ == "__main__":
    main()
