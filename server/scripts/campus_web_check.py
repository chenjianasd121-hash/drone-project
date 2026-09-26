"""Verify campus options and order persistence in an isolated real backend; no Agent commands."""
import os
import shutil
import subprocess
from campus_locations import seed_campus
from local import ROOT, db, environment, settings, start

if __name__ == "__main__":
    config = settings("cloudwing_test_backend")
    seed_campus(config)
    os.environ["CLOUDWING_MQTT_ENABLED"] = "false"
    os.environ["CLOUDWING_REGISTRATION_ENABLED"] = "true"
    os.environ["CLOUDWING_DEVELOPMENT_SMS_CODE_ENABLED"] = "true"
    process = None
    try:
        process, runtime = start(config)
        env = environment()
        env.update(CAMPUS_TEST_API=runtime["base_url"], NO_PROXY="127.0.0.1,localhost", no_proxy="127.0.0.1,localhost")
        subprocess.run([shutil.which("node"), "scripts/check-campus-route-live.mjs"], cwd=ROOT / "web", env=env, check=True)
        with db(config) as connection, connection.cursor() as cursor:
            cursor.execute("SELECT station_id,node_id,status FROM delivery_order WHERE remark='CAMPUS_ROUTE_ACCEPTANCE' ORDER BY created_at DESC LIMIT 1")
            assert cursor.fetchone() == ("HYPC-DX-STATION", "HYPC-GS-NODE", "CANCELLED")
        print("PASS MySQL campus order references, cancellation and no implicit flight")
    finally:
        if process and process.poll() is None:
            process.terminate()
            try:
                process.wait(timeout=20)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait(timeout=10)
