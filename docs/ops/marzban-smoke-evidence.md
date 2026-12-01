# Marzban local smoke — evidence (issue #3)

**Date:** 2026-12-01  
**Environment:** CI/agent sandbox  

## Attempt

1. Installed `docker.io` via apt (20.10.24).
2. `service docker start` / `dockerd`: daemon did not become available (`Cannot connect to the Docker daemon`; `mkdir: cannot create directory 'cpu': Read-only file system` during start).

## Result

| Step | Status |
|------|--------|
| `docker compose up` (deploy/marzban) | **BLOCKED** — Docker daemon unavailable in this environment |
| `scripts/marzban/smoke-api.sh` against live Marzban | **BLOCKED** — no running instance |

## Operator next steps

On a real VPN Host or dev machine with working Docker:

```bash
cd deploy/marzban && cp .env.example .env
# set SUDO_PASSWORD in .env
docker compose up -d
# wait ~30s for first boot
export MARZBAN_BASE_URL=http://127.0.0.1:8000
export MARZBAN_ADMIN_USER=marzban_admin
export MARZBAN_ADMIN_PASS='...'
../../scripts/marzban/smoke-api.sh
```

Or use production install per `docs/ops/marzban-vpn-host.md` and run the same script with `MARZBAN_BASE_URL=https://YOUR_DOMAIN:8000`.