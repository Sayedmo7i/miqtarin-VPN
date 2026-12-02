# Secrets rotation — Marzban (VPN Host trial)

> **Scope:** `/opt/muqtaren-marzban` / container `muqtaren-marzban` only.  
> Do **not** touch `t3code`, other aaPanel sites, or unrelated DBs.  
> **Never** commit passwords, paste them into GitHub issues/PR bodies, or log them in chat.

## What authenticates the Marzban admin

On this trial install, the sudo admin comes from compose `.env`:

- `SUDO_USERNAME`
- `SUDO_PASSWORD`

Marzban loads these into in-process `SUDOERS`. Changing the password in the DB alone is **not** enough while env sudo is active — update `.env` and recreate the container so the new value is loaded.

Panel URL: `https://marzban.muqtaren.com` (Nginx → `https://127.0.0.1:18000`).

## Rotate admin password (runbook)

1. SSH to the VPN Host. Work only under `/opt/muqtaren-marzban`.
2. Confirm durable data is intact before recreate:
   - `test -f data/xray_config.json`
   - compose still bind-mounts `./data` and sets `XRAY_JSON=/var/lib/marzban/xray_config.json`
3. Generate a strong password out-of-band (password manager / `openssl rand -base64 32`). **Do not** write it into the repo.
4. Backup then edit `.env` (mode `600`):
   - `cp -a .env .env.bak.$(date +%Y%m%d%H%M%S)`
   - set `SUDO_PASSWORD=<new>` (keep `SUDO_USERNAME` unless renaming deliberately)
5. Recreate **only** this project so env reloads:
   - `docker compose up -d --force-recreate`
6. Verify:
   - New password: `POST /api/admin/token` → `200` + `access_token`
   - Old password: same call → `401`
   - `GET /api/inbounds` still includes **vless** (REALITY durability from issue #20)
7. Update App Host / agent env copies of `MARZBAN_ADMIN_USER` / `MARZBAN_ADMIN_PASS` via secret channels only (never git).
8. Record rotation in the team ops log (Cairo time): date, who, **that** rotation happened — not the secret value.

## Cleanup temporary smoke users

After API smoke (`scripts/marzban/smoke-api.sh`), remove users named `muqtaren_smoke_*`:

```bash
# with a valid admin token
curl -sk -X DELETE "https://marzban.muqtaren.com/api/user/USERNAME" \
  -H "Authorization: Bearer $TOKEN"
```

Confirm with `GET /api/users` that no `muqtaren_smoke_*` remain. Leave real/customer users untouched.

## Checklist (quick)

- [ ] Only `muqtaren-marzban` recreated
- [ ] `data/xray_config.json` still present; inbounds include vless
- [ ] Old admin password rejected; new accepted
- [ ] Smoke users deleted
- [ ] App Host `MARZBAN_*` updated privately
- [ ] No plaintext secret in git / GitHub / chat

## Related

- Daily ops: [daily-checklist.md](./daily-checklist.md) §3
- Host layout: [marzban-aapanel-safe-guide.md](./marzban-aapanel-safe-guide.md)
- PanelGateway env: [panel-gateway.md](./panel-gateway.md)
