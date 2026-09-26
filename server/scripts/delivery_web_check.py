"""Real browser -> Java/MySQL -> MQTT -> existing simulation Agent acceptance."""
import json
import os
import shutil
import subprocess
import sys
import uuid
from local import ROOT, db, environment, seed, settings, start


def stop(process):
    if process and process.poll() is None:
        process.terminate()
        try:
            process.wait(timeout=20)
        except subprocess.TimeoutExpired:
            process.kill()
            process.wait(timeout=10)


if __name__ == "__main__":
    config = settings("cloudwing_test_backend")
    if config["database"] != "cloudwing_test_backend":
        raise ValueError("Only the isolated test database is allowed")
    run_id = uuid.uuid4().hex[:12]
    agent_id, drone_id = "WEB-CHECK-A-" + run_id, "WEB-CHECK-D-" + run_id
    folder = ROOT / "tmp/delivery-web" / run_id
    folder.mkdir(parents=True)
    seed(config, agent_id, drone_id, "web-sim-v1")
    agent_config = json.loads((ROOT / "agent/config/agent.mqtt-local.example.json").read_text(encoding="utf-8"))
    agent_config.update(agent_id=agent_id, drone_id=drone_id, config_version="web-sim-v1",
                        mqtt_client_id="cw-web-check-agent-" + run_id, allow_actuation=False,
                        simulation_action_delay_ms=1500, local_event_store_path=str(folder / "events.sqlite3"))
    agent_path = folder / "agent.json"
    agent_path.write_text(json.dumps(agent_config, indent=2), encoding="utf-8")
    os.environ["CLOUDWING_MQTT_ENABLED"] = "true"
    os.environ["CLOUDWING_REGISTRATION_ENABLED"] = "true"
    os.environ["CLOUDWING_OPERATOR_REGISTRATION_INVITE_CODE"] = "1234"
    backend = agent = None
    try:
        backend, runtime = start(config, mqtt_client_id="cw-web-check-server-" + run_id)
        env = environment()
        env["PYTHONPATH"] = str(ROOT / "agent/src")
        env.update(DELIVERY_TEST_API=runtime["base_url"], DELIVERY_TEST_AGENT=agent_id,
                   DELIVERY_TEST_DRONE=drone_id, DELIVERY_TEST_RUN=run_id,
                   NO_PROXY="127.0.0.1,localhost", no_proxy="127.0.0.1,localhost")
        with (folder / "agent.log").open("w", encoding="utf-8") as log:
            agent = subprocess.Popen([sys.executable, "-B", "-m", "cloudwing_agent.mqtt_main",
                                      "--config", str(agent_path), "--allow-simulated-actuation"],
                                     cwd=ROOT, env=env, stdout=log, stderr=subprocess.STDOUT,
                                     creationflags=subprocess.CREATE_NO_WINDOW if os.name == "nt" else 0)
            subprocess.run([shutil.which("node"), "scripts/check-delivery-live.mjs"], cwd=ROOT / "web", env=env, check=True)
        evidence_path = ROOT / "web/qa/delivery-live" / run_id / "result.json"
        evidence = json.loads(evidence_path.read_text(encoding="utf-8"))
        with db(config) as conn, conn.cursor() as cur:
            cur.execute("SELECT status,package_quantity,package_weight_kg FROM delivery_order WHERE order_id=%s", (evidence["order_id"],))
            row = cur.fetchone()
            assert row and row[0] == "COMPLETED" and row[1] == 2 and float(row[2]) == 0.1, row
            cur.execute("SELECT COUNT(*) FROM delivery_event WHERE mission_id=%s", (evidence["mission_id"],))
            assert cur.fetchone()[0] == 1
            cur.execute("SELECT COUNT(*) FROM command WHERE mission_id=%s AND command_type='MISSION_START'", (evidence["mission_id"],))
            assert cur.fetchone()[0] == 1
        print("PASS MySQL completed order, persisted package quantity/weight, exactly one start command and one simulated delivery fact")
        print("Evidence:", evidence_path)
    finally:
        stop(agent)
        stop(backend)
        # Only retire this run's isolated device; retain all order and event evidence.
        with db(config, migration=True) as conn, conn.cursor() as cur:
            cur.execute("UPDATE drone_agent SET is_enabled=FALSE WHERE agent_id=%s", (agent_id,))
            cur.execute("UPDATE drone SET is_enabled=FALSE WHERE drone_id=%s", (drone_id,))
