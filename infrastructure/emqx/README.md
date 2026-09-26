# Local EMQX Broker

Development-only EMQX Open Source 5.8.8 for the CloudWing simulated Agent.
This starts only a broker, not the Agent or a flight controller.

## Start and Stop

Run in a new PowerShell window while Docker Desktop is running:

```powershell
cd F:\CloudWing\infrastructure\emqx
docker compose up -d --wait --wait-timeout 180
docker compose ps
docker compose logs --tail 100 emqx
```

Stop without deleting data:

```powershell
docker compose stop
```

Start again with `docker compose up -d --wait --wait-timeout 180`.
If `docker` is not found, reopen PowerShell after installing Docker Desktop.
This machine also has its CLI at:
`C:\Users\LEGION\AppData\Local\Programs\DockerDesktop\resources\bin\docker.exe`.
For a terminal opened before Docker was installed, temporarily refresh PATH:

```powershell
$env:PATH = 'C:\Users\LEGION\AppData\Local\Programs\DockerDesktop\resources\bin;' + $env:PATH
```

This also makes Docker's credential helper available when pulling images.

## Local Endpoints

| Service | Address |
| --- | --- |
| Dashboard | http://127.0.0.1:18083 |
| MQTT TCP | 127.0.0.1:1883 |
| MQTT WebSocket | ws://127.0.0.1:8083/mqtt |

The initial Dashboard credentials are `admin` / `public`.
Change the password at first login. Dashboard credentials are NOT MQTT
client credentials. The Dashboard supports Chinese in its language menu.

MQTT currently uses the image's default anonymous access, with no TLS.
All published ports bind to IPv4 loopback, so this setup is only for clients
on this Windows machine. Configure MQTT authentication and per-device/topic
authorization before Agent integration tests involving security. Keep the
flight controller simulated. Never expose this configuration to the LAN or
Internet; a production deployment also needs TLS and a maintained release.

For a basic manual test, use the Dashboard WebSocket client, connect to
`127.0.0.1:8083` with path `/mqtt`, subscribe to
`cloudwing/local/smoke`, and publish a non-retained test message there.
Do not publish test payloads to real mission-command topics.

## Persistence

- Broker database and Dashboard changes: `./data`.
- Broker log files: `./log`.
- Both resolve under `F:\CloudWing\infrastructure\emqx`.
- Keep `hostname` and `EMQX_NODE__NAME` stable to reuse the broker database.
- The standalone node uses `emqx@127.0.0.1` inside the container, avoiding
  hostname-dependent Erlang management connections. Do not use this node
  address for a multi-node cluster.
- Docker's image storage uses Docker Desktop's configured F-drive disk image.
- Local data and secrets are excluded from version control.
- Do not delete `data` to troubleshoot a startup error. Inspect logs first.

## Version and License

The image is pinned to `emqx/emqx:5.8.8`, an older EMQX Open Source release,
to match the requested open-source local test environment. Do not use a
floating `latest` tag: EMQX 5.9 and later use Business Source License 1.1
and have different commercial-use conditions. Reevaluate maintained
versions, security updates and licensing before production deployment.

Official references:

- https://hub.docker.com/r/emqx/emqx/tags?name=5.8.8
- https://github.com/emqx/emqx/blob/v5.8.8/LICENSE
- https://github.com/emqx/emqx/blob/6.3.0/LICENSE
