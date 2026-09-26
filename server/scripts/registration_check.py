"""Real registration browser check against an isolated, temporary backend; never restart user services."""
import os
import shutil
import subprocess
from local import ROOT, environment, free_port, settings, start

if __name__ == "__main__":
    config = settings("cloudwing_test_backend")
    if config["database"] != "cloudwing_test_backend":
        raise ValueError("Registration checks may only use the isolated test database")
    os.environ["CLOUDWING_MQTT_ENABLED"] = "false"
    process = None
    try:
        process, runtime = start(config, free_port(0))
        env = environment()
        env["REGISTRATION_TEST_API"] = runtime["base_url"]
        env["NO_PROXY"] = env["no_proxy"] = "127.0.0.1,localhost"
        subprocess.run([shutil.which("node"), "scripts/check-registration-live.mjs"],
                       cwd=ROOT / "web", env=env, check=True)
    finally:
        if process and process.poll() is None:
            process.terminate()
            try:
                process.wait(timeout=20)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait(timeout=10)
