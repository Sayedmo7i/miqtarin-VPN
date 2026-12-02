# Secrets rotation

> **Never** commit passwords, API keys, or webhook secrets.  
> Do **not** paste them into GitHub issues/PR bodies, chat, or Laravel logs.  
> Record in the team ops log (Cairo time): date, who, **that** rotation happened — not the secret value.

This runbook covers three live credential classes:

1. Marzban admin (VPN Host)
2. WasenderAPI session key (App Host)
3. SMS Bridge payment-gateway webhook secrets (App Host DB)

---

# WasenderAPI (`WASENDER_API_KEY`)

> **Scope:** App Host `.env` only. See [wasender-otp.md](./wasender-otp.md).

## When to rotate

- Key leaked in chat, ticket, screenshot, or log
- WhatsApp session re-linked / new Wasender session created
- Staff with access to the key leaves ops

## Rotate (runbook)

1. Open the [Wasender dashboard](https://wasenderapi.com/), disconnect or recreate the session if compromised, connect WhatsApp via QR.
2. Copy the **new** session API key out-of-band (password manager). Do not write it into the repo.
3. SSH to App Host. Backup then edit `apps/api/.env` (mode `600`):
   - `cp -a .env .env.bak.$(date +%Y%m%d%H%M%S)`
   - set `WASENDER_API_KEY=<new>`
4. Reload config: `php artisan config:clear` (or rebuild `config:cache` on production).
5. Smoke OTP request only (handset receives WhatsApp): see [wasender-otp.md](./wasender-otp.md) or `scripts/app-host/smoke-wasender-otp.sh`.
6. Revoke/delete the old session key in Wasender if the UI still shows it.
7. Ops log: date, who, “Wasender key rotated” — not the value.

## Checklist (Wasender)

- [ ] New key only on App Host `.env` (mode `600`)
- [ ] Session **Connected** in Wasender dashboard
- [ ] OTP smoke request delivers WhatsApp to a test phone
- [ ] No plaintext key in git / GitHub / chat / `laravel.log`

---

# SMS Bridge webhook secrets

> **Scope:** `payment_gateways.webhook_secret` in the App Host database.  
> Forwarder URL on the Egypt Android phone. See [sms-bridge-egypt.md](./sms-bridge-egypt.md).

## When to rotate

- Secret appeared in a shared URL, ticket, or log
- Forwarder phone replaced or re-provisioned
- Suspected forged webhook traffic

## Rotate (runbook)

1. Generate a strong secret out-of-band (`openssl rand -hex 32`). Do not commit it.
2. In Admin, update the Payment Gateway `webhook_secret` (or SQL update on App Host — never commit the SQL with the value).
3. Update the SMS Forwarder URL/header on the phone:
   - Query: `?gateway=vodafone_cash&secret=<new>` (or `instapay`)
   - Or header `X-Webhook-Secret: <new>`
4. Post a fixture smoke: `SMS_WEBHOOK_SECRET=… ./scripts/app-host/smoke-sms-webhook.sh`
5. Confirm `GET /api/admin/ops/sms-bridge` shows a fresh webhook; old secret returns `403`.
6. Ops log: date, who, gateway id/code, “webhook secret rotated” — not the value.

## Checklist (SMS Bridge)

- [ ] New secret only in DB + forwarder phone config
- [ ] Fixture or real SMS returns `approved` / `awaiting_match` / `idempotent`
- [ ] Old secret rejected (`403`)
- [ ] No plaintext secret in git / GitHub / chat

---

# Marzban (VPN Host trial)

> **Scope:** `/opt/muqtaren-marzban` / container `muqtaren-marzban` only.  
> Do **not** touch `t3code`, other aaPanel sites, or unrelated DBs.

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

- Daily ops: [daily-checklist.md](./daily-checklist.md)
- Wasender OTP: [wasender-otp.md](./wasender-otp.md)
- SMS Bridge Egypt: [sms-bridge-egypt.md](./sms-bridge-egypt.md)
- Host layout: [marzban-aapanel-safe-guide.md](./marzban-aapanel-safe-guide.md)
- PanelGateway env: [panel-gateway.md](./panel-gateway.md)
