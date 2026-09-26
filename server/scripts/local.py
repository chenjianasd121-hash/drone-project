"""Repeatable local setup/build/migrate/start; secrets never printed or put in command lines."""
from __future__ import annotations

import argparse
import getpass
import json
import os
import re
import secrets
import socket
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SERVER = ROOT / "server"
LOCAL = SERVER / ".local"
MAVEN = Path(os.environ.get("CLOUDWING_MAVEN", r"D:\develop\apache-maven-3.9.4\bin\mvn.cmd"))
REPO = os.environ.get("CLOUDWING_MAVEN_REPO", r"D:\develop\apache-maven-3.9.4\mvn_repo")
JAVA_HOME = Path(os.environ.get("CLOUDWING_JAVA_HOME", r"C:\Java\JDK17"))


def environment():
    env = os.environ.copy()
    temp = ROOT / "tmp/server"
    temp.mkdir(parents=True, exist_ok=True)
    env.update(TEMP=str(temp), TMP=str(temp), TMPDIR=str(temp), JAVA_HOME=str(JAVA_HOME),
               PYTHONDONTWRITEBYTECODE="1", PYTHONPYCACHEPREFIX=str(ROOT / ".cache/pycache"),
               PIP_CACHE_DIR=str(ROOT / ".cache/pip"))
    return env


def maven(*args, env=None):
    cmd = [str(MAVEN), "-B", "-ntp", "-gs", str(SERVER / "settings.xml"), "-s", str(SERVER / "settings.xml"),
           "-f", str(SERVER / "pom.xml"), f"-Dmaven.repo.local={REPO}", *args]
    subprocess.run(cmd, cwd=SERVER, env=env or environment(), check=True)


def validate_db(name):
    if not re.fullmatch(r"cloudwing(?:_test_[a-z0-9_]{1,32})?", name):
        raise ValueError("Only cloudwing or isolated cloudwing_test_* databases are allowed")


def settings(name):
    validate_db(name)
    return json.loads((LOCAL / f"{name}.json").read_text(encoding="utf-8"))


def account_username(config, role):
    return config.get("account_usernames", {}).get(role, "demo_" + role)


def db(config, *, migration=False):
    import pymysql
    return pymysql.connect(host="127.0.0.1", port=config["port"], user=config["migration_user" if migration else "app_user"],
                           password=config["migration_password" if migration else "app_password"], database=config["database"],
                           charset="utf8mb4", autocommit=True, init_command="SET time_zone='+00:00'")


def app_env(config, *, migration=False):
    env = environment()
    name = config["database"]
    env.update(CLOUDWING_DB_URL=f"jdbc:mysql://127.0.0.1:{config['port']}/{name}?connectionTimeZone=UTC&forceConnectionTimeZoneToSession=true&sslMode=DISABLED&allowPublicKeyRetrieval=true",
               CLOUDWING_DB_USERNAME=config["migration_user" if migration else "app_user"],
               CLOUDWING_DB_PASSWORD=config["migration_password" if migration else "app_password"],
               CLOUDWING_JWT_SECRET=config["jwt_secret"], CLOUDWING_MQTT_LOCAL_DEVELOPMENT="true",
               CLOUDWING_MQTT_CLIENT_ID="cw-server-" + name, CLOUDWING_MIGRATE="false",
               CLOUDWING_LOG_FILE=str(SERVER / "target/logs" / (name + ".log")))
    return env


def initialize(name, port):
    import pymysql
    validate_db(name)
    LOCAL.mkdir(parents=True, exist_ok=True)
    root_password = os.environ.get("CLOUDWING_INIT_PASSWORD") or getpass.getpass("Local MySQL initialization password: ")
    root = pymysql.connect(host="127.0.0.1", port=port, user="root", password=root_password, autocommit=True)
    path = LOCAL / f"{name}.json"
    try:
        with root.cursor() as cur:
            cur.execute("SELECT VERSION(),@@port,@@datadir")
            print("MySQL inspected:", cur.fetchone())
            cur.execute("SHOW DATABASES")
            existing = {row[0] for row in cur.fetchall()}
            print("Existing databases:", ", ".join(sorted(existing)))
            if name in existing:
                cur.execute("SELECT table_name FROM information_schema.tables WHERE table_schema=%s", (name,))
                tables = {row[0] for row in cur.fetchall()}
                if tables and "flyway_schema_history" not in tables:
                    raise RuntimeError("Refusing nonempty schema without Flyway history")
            else:
                cur.execute(f"CREATE DATABASE `{name}` CHARACTER SET utf8mb4 COLLATE utf8mb4_bin")
            if path.exists():
                config = settings(name)
                if config["port"] != port:
                    raise RuntimeError("Saved database port differs")
            else:
                suffix = secrets.token_hex(4)
                config = dict(database=name, port=port, app_user="cw_app_" + suffix,
                              migration_user="cw_migrate_" + suffix, app_password=secrets.token_urlsafe(32),
                              migration_password=secrets.token_urlsafe(32), jwt_secret=secrets.token_urlsafe(48),
                              accounts={role: secrets.token_urlsafe(18) for role in ("user", "operator", "admin", "other")})
                for role in ("app", "migration"):
                    user = config[role + "_user"]
                    cur.execute("SELECT COUNT(*) FROM mysql.user WHERE user=%s", (user,))
                    if cur.fetchone()[0]:
                        raise RuntimeError("Generated database account already exists; refusing to alter it")
                    cur.execute("CREATE USER %s@'localhost' IDENTIFIED BY %s", (user, config[role + "_password"]))
                    privileges = "SELECT, INSERT, UPDATE" if role == "app" else "SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES"
                    cur.execute(f"GRANT {privileges} ON `{name}`.* TO %s@'localhost'", (user,))
                path.write_text(json.dumps(config, indent=2), encoding="utf-8")
            print("Dedicated schema/account scope:", name, "(no existing accounts or tables replaced)")
    finally:
        root.close()


def migrate(config):
    maven("compile", "dependency:build-classpath", "-Dmdep.outputFile=target/classpath.txt")
    cp = str(SERVER / "target/classes") + os.pathsep + (SERVER / "target/classpath.txt").read_text().strip()
    subprocess.run([str(JAVA_HOME / "bin/java.exe"), f"-Djava.io.tmpdir={ROOT / 'tmp/server'}", "-cp", cp,
                    "com.cloudwing.server.config.MigrationTool"], cwd=SERVER, env=app_env(config, migration=True), check=True)


def seed(config, agent_id="DEMO-SIM-AGENT-1", drone_id="DEMO-SIM-DRONE-1", version="server-sim-v1"):
    import bcrypt
    with db(config, migration=True) as conn, conn.cursor() as cur:
        for role, password in config["accounts"].items():
            username = account_username(config, role)
            cur.execute("SELECT user_id FROM user_account WHERE username=%s", (username,))
            if not cur.fetchone():
                cur.execute("INSERT INTO user_account(user_id,username,password_hash,display_name,role_code) VALUES (%s,%s,%s,%s,%s)",
                            (username, username, bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode(), username,
                             "USER" if role == "other" else role.upper()))
        cur.execute("INSERT INTO delivery_station(station_id,station_name,latitude_deg,longitude_deg,status) VALUES ('SIM-STATION-1','Simulation station',30.5,114.3,'ENABLED') ON DUPLICATE KEY UPDATE station_id=station_id")
        cur.execute("INSERT INTO delivery_node(node_id,station_id,node_name,latitude_deg,longitude_deg,april_tag_id,status) VALUES ('SIM-NODE-1','SIM-STATION-1','Simulation node',30.501,114.301,7,'ENABLED') ON DUPLICATE KEY UPDATE node_id=node_id")
        if config["database"] != "cloudwing" and agent_id == "DEMO-SIM-AGENT-1":
            agent_id = "SEED-A-" + config["database"]
            drone_id = "SEED-D-" + config["database"]
        register(cur, agent_id, drone_id, version)
    print("Seed preserved existing records; accounts:", "/".join(account_username(config, role) for role in ("user", "operator", "admin")), "; simulation binding:", agent_id)


def register(cur, agent_id, drone_id, version):
    if not all(re.fullmatch(r"[A-Za-z0-9_-]{1,64}", v) for v in (agent_id, drone_id, version)):
        raise ValueError("Invalid simulation identifiers")
    cur.execute("SELECT drone_id,config_version FROM drone_agent WHERE agent_id=%s", (agent_id,))
    row = cur.fetchone()
    if row:
        if row != (drone_id, version):
            raise RuntimeError("Existing binding differs; refusing to rebind")
        return
    cur.execute("INSERT INTO drone(drone_id,drone_name,model,flight_controller_type) VALUES (%s,%s,'SIMULATION','SimulatedFlightController')", (drone_id, drone_id))
    cur.execute("INSERT INTO drone_agent(agent_id,agent_name,drone_id,agent_version,config_version) VALUES (%s,%s,%s,'unknown',%s)", (agent_id, agent_id, drone_id, version))


def free_port(preferred=8080):
    with socket.socket() as sock:
        try:
            sock.bind(("127.0.0.1", preferred))
        except OSError:
            sock.bind(("127.0.0.1", 0))
        return sock.getsockname()[1]


def start(config, port=None, *, mqtt_client_id=None):
    port = free_port(port or 8080)
    env = app_env(config)
    env["CLOUDWING_PORT"] = str(port)
    if mqtt_client_id is not None:
        env["CLOUDWING_MQTT_CLIENT_ID"] = mqtt_client_id
    jar = SERVER / "target/server-0.1.0.jar"
    if not jar.exists():
        raise RuntimeError("Build package first")
    logs = SERVER / "target/logs"
    logs.mkdir(parents=True, exist_ok=True)
    instance_id = secrets.token_hex(16)
    with (logs / f"{config['database']}-console.log").open("a", encoding="utf-8") as output:
        process = subprocess.Popen([str(JAVA_HOME / "bin/java.exe"), f"-Djava.io.tmpdir={ROOT / 'tmp/server'}", "-Duser.timezone=UTC", f"-Dcloudwing.instance-id={instance_id}", "-jar", str(jar)],
                                   cwd=SERVER, env=env, stdout=output, stderr=subprocess.STDOUT,
                                   creationflags=subprocess.CREATE_NO_WINDOW if os.name == "nt" else 0)
    runtime = dict(pid=process.pid, port=port, base_url=f"http://127.0.0.1:{port}", database=config["database"], instance_id=instance_id)
    (LOCAL / f"{config['database']}-runtime.json").write_text(json.dumps(runtime, indent=2), encoding="utf-8")
    import urllib.request
    import urllib.error
    for _ in range(120):
        if process.poll() is not None:
            raise RuntimeError("Server exited; inspect its dedicated console log")
        try:
            urllib.request.urlopen(runtime["base_url"] + "/api/v1/auth/me", timeout=1)
        except urllib.error.HTTPError as error:
            if error.code == 401:
                print("Backend ready:", runtime["base_url"], "PID", process.pid)
                return process, runtime
        except OSError:
            pass
        time.sleep(.5)
    process.terminate()
    process.wait(timeout=20)
    raise RuntimeError("Server startup timed out")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("action", choices=["init", "migrate", "seed", "start", "stop", "agent-config", "build", "verify"])
    parser.add_argument("--database", default="cloudwing")
    parser.add_argument("--port", type=int, default=3306)
    parser.add_argument("--http-port", type=int, default=8080)
    args = parser.parse_args()
    if args.action == "init":
        initialize(args.database, args.port)
    elif args.action == "migrate":
        migrate(settings(args.database))
    elif args.action == "seed":
        seed(settings(args.database))
    elif args.action == "start":
        start(settings(args.database), args.http_port)
    elif args.action == "stop":
        validate_db(args.database)
        runtime = json.loads((LOCAL / f"{args.database}-runtime.json").read_text())
        pid, instance = int(runtime["pid"]), runtime["instance_id"]
        if not re.fullmatch(r"[a-f0-9]{32}", instance):
            raise RuntimeError("Invalid runtime identity")
        command = f"$p=Get-CimInstance Win32_Process -Filter 'ProcessId={pid}'\nif (-not $p) {{ exit 0 }}\nif (-not $p.CommandLine.Contains('-Dcloudwing.instance-id={instance}')) {{ throw 'PID identity mismatch; refusing to stop' }}\nStop-Process -Id {pid}"
        subprocess.run(["powershell", "-NoProfile", "-Command", command], check=True)
    elif args.action == "agent-config":
        if args.database != "cloudwing":
            raise RuntimeError("Use integration.py for isolated test Agent configurations")
        template = json.loads((ROOT / "agent/config/agent.mqtt-local.example.json").read_text(encoding="utf-8"))
        template.update(agent_id="DEMO-SIM-AGENT-1", drone_id="DEMO-SIM-DRONE-1", config_version="server-sim-v1",
                        mqtt_client_id="cw-backend-demo-agent", allow_actuation=False,
                        local_event_store_path=str(ROOT / "tmp/server-demo-agent/events.sqlite3"))
        path = LOCAL / "demo-agent.json"
        if path.exists():
            print("Existing simulation configuration preserved:", path)
        else:
            path.write_text(json.dumps(template, indent=2), encoding="utf-8")
            print("Simulation-only configuration (actuation disabled):", path)
    else:
        maven("package" if args.action == "build" else "verify")


if __name__ == "__main__":
    main()
