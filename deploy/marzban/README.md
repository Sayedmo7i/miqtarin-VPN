# deploy/marzban — MUQTAREN trial compose

Isolated Marzban stack for the VPN Host / aaPanel **trial** under `/opt/muqtaren-marzban`.

## Durable VLESS TCP REALITY

| Setting | Value |
|---------|--------|
| Protocol | VLESS TCP REALITY |
| Port | `8443` (published on host) |
| SNI / dest | `ea.com` / `ea.com:443` |
| Core config path | `/var/lib/marzban/xray_config.json` → host `./data/xray_config.json` |

**Why recreate used to drop VLESS:** without `XRAY_JSON=/var/lib/marzban/xray_config.json`, Marzban wrote core config into the container filesystem. Recreate replaced that layer. SQLite in the volume survived; inbounds did not.

## Quick start

```bash
sudo mkdir -p /opt/muqtaren-marzban
# copy this directory’s files into /opt/muqtaren-marzban
cd /opt/muqtaren-marzban
cp .env.example .env   # set SUDO_PASSWORD; keep XRAY_JSON
mkdir -p data secrets && chmod 700 secrets
docker compose up -d
# copy ensure script from repo scripts/marzban/ or keep next to compose
./ensure-vless-reality-inbound.sh
```

Keys land in `secrets/reality.env` (mode 600). Never commit or paste private keys / admin passwords into git, PRs, or issues.

## Recreate without losing inbound

```bash
cd /opt/muqtaren-marzban
docker compose up -d --force-recreate
./ensure-vless-reality-inbound.sh   # no-op if still present; re-seeds if wiped
```

Avoid `docker compose down -v` unless you intend to wipe `./data`.

## Verify

```bash
# after SSH tunnel or on-host:
TOKEN=...   # from POST /api/admin/token — do not log the password
curl -sS -H "Authorization: Bearer ${TOKEN}" http://127.0.0.1:18000/api/inbounds
# must include a vless entry → Create User shows VLESS
```

Full runbook: [`docs/ops/marzban-aapanel-safe-guide.md`](../../docs/ops/marzban-aapanel-safe-guide.md) § durable Reality inbound.
