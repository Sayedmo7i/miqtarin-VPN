# Deploy App Host API (Laravel) — separate from VPN Host

> **Audience:** operator deploying `apps/api` on **App Host** (aaPanel site **or** a separate VPS).  
> **ADR:** [0011 — Split App Host and VPN Host](../adr/0011-split-app-host-and-vpn-host.md)  
> **Related:** [marzban-vpn-host.md](./marzban-vpn-host.md) · [panel-gateway.md](./panel-gateway.md)

---

## 0. Safety — what this runbook touches

| Touch ✅ | Do **not** touch ❌ |
|----------|---------------------|
| New aaPanel **site** (or new VPS) for Laravel | Existing aaPanel sites / their Nginx vhosts |
| New MySQL/MariaDB **database + user** for this app | Other databases, Marzban DB, `t3code` data |
| App `.env` on the App Host only | Committing secrets; Marzban container / `/opt/marzban` |
| PHP 8.3+ for this site | Changing ports **80/443** ownership away from Nginx |

VPN Panel stays on **VPN Host** (e.g. `https://marzban.muqtaren.com`). Laravel talks to it over `MARZBAN_*` only.

```
[Flutter] → https://api.EXAMPLE → App Host (Laravel) → https://marzban.muqtaren.com (Marzban API)
```

Suggested App Host hostname: **`api.muqtaren.com`** (operator may choose another subdomain). Do not colocate Laravel inside the Marzban container.

---

## 1. Choose a path

| Path | When |
|------|------|
| **A — aaPanel site** on the existing App Host VPS | Default per ADR 0011; commerce on aaPanel |
| **B — Separate VPS** | Extra isolation; same Laravel steps, Nginx + PHP-FPM without aaPanel UI |

Both paths use the same code, `.env` keys, `deploy/app-host/deploy.sh`, and `scripts/app-host/smoke-https.sh`.

---

## 2. Path A — aaPanel site

### 2.1 DNS + site

1. Create DNS **A/AAAA** for `api.muqtaren.com` (or your hostname) → App Host public IP.
2. aaPanel → **Website** → **Add site**:
   - Domain: the hostname above
   - Root: e.g. `/www/wwwroot/muqtaren-api` (new directory — do not reuse another site’s root)
   - PHP: **8.3+**
3. Issue **Let's Encrypt** SSL for the site (aaPanel SSL tab). Force HTTPS.

### 2.2 Code

```bash
# SSH / aaPanel Terminal — example paths
sudo mkdir -p /www/wwwroot/muqtaren-api
sudo git clone https://github.com/Sayedmo7i/miqtarin-VPN.git /www/wwwroot/muqtaren-api
# or: upload release / rsync apps/api into that tree
```

Point the site **document root** at `.../apps/api/public` (aaPanel: site settings → root / or use `deploy/app-host/nginx-site.conf.example` as a reference — merge carefully; do not overwrite other vhosts).

### 2.3 Database

aaPanel → **Database** → create MySQL/MariaDB database + user (e.g. `muqtaren_vpn`). Record host/user/password for `.env` only.

### 2.4 Environment

```bash
cd /www/wwwroot/muqtaren-api/apps/api
cp .env.example .env
nano .env   # never commit this file
```

Minimum production values:

```env
APP_NAME="MUQTAREN VPN"
APP_ENV=production
APP_DEBUG=false
APP_URL=https://api.muqtaren.com
APP_KEY=                 # filled by key:generate
LOG_LEVEL=warning

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=muqtaren_vpn
DB_USERNAME=muqtaren
DB_PASSWORD=<secret>

# VPN Host (live) — admin password stays on App Host only
MARZBAN_BASE_URL=https://marzban.muqtaren.com
MARZBAN_ADMIN_USER=<panel-admin>
MARZBAN_ADMIN_PASS=<secret>
MARZBAN_VERIFY_SSL=true
MARZBAN_VLESS_INBOUNDS="VLESS TCP REALITY"

# Wasender (live OTP — HttpWasenderClient outside APP_ENV=testing)
WASENDER_API_KEY=<secret>
WASENDER_API_URL=https://www.wasenderapi.com/api/send-message
WASENDER_OTP_TTL_MINUTES=10

# CORS & Google OAuth allowlist (Ticket 26 / Pure-API cutover)
FRONTEND_URL=https://vpn.muqtaren.com
ADMIN_FRONTEND_URL=https://admin.vpn.muqtaren.com
GOOGLE_CLIENT_ID=<client-id>
GOOGLE_CLIENT_SECRET=<client-secret>
GOOGLE_REDIRECT_URI="${APP_URL}/api/auth/google/callback"
GOOGLE_ALLOWED_REDIRECT_URIS=https://vpn.muqtaren.com/auth/google/callback
```

Full key list: [`apps/api/.env.example`](../../apps/api/.env.example).

SMS Bridge webhook secrets are **not** env vars. Store them on each Payment Gateway row and in the Egypt phone forwarder URL. See [sms-bridge-egypt.md](./sms-bridge-egypt.md).

### 2.5 Install + migrate

```bash
cd /www/wwwroot/muqtaren-api
chmod +x deploy/app-host/deploy.sh scripts/app-host/smoke-https.sh
export APP_HOST_ROOT=/www/wwwroot/muqtaren-api
./deploy/app-host/deploy.sh
```

Or manually: `composer install --no-dev`, `php artisan key:generate`, `php artisan migrate --force`, `config|route|view:cache`.

Ensure `storage/` and `bootstrap/cache/` are writable by the PHP-FPM user (aaPanel usually `www`).

### 2.6 Queue worker (recommended)

If using database/redis queues (Wasender OTP, panel sync jobs):

```bash
# Example supervisor program — adjust paths/user
php /www/wwwroot/muqtaren-api/apps/api/artisan queue:work --sleep=1 --tries=3
```

---

## 3. Path B — separate VPS (no aaPanel)

1. Ubuntu/Debian VPS, PHP 8.3-FPM, Nginx, Composer, MySQL/MariaDB.
2. Clone repo; set `root` to `apps/api/public` using `deploy/app-host/nginx-site.conf.example`.
3. Certbot for TLS on the API hostname.
4. Same `.env` + `./deploy/app-host/deploy.sh` as Path A.
5. Still point `MARZBAN_BASE_URL` at the **VPN Host** (`https://marzban.muqtaren.com`), not localhost.

---

## 4. Pure-API Cutover & Health Endpoints

`apps/api` operates in **pure-API mode** (`vpn.api.muqtaren.com`) with zero customer or admin Blade HTML UI. Customer portal runs on `https://vpn.muqtaren.com` and operator admin console runs isolated on `https://admin.vpn.muqtaren.com` (see [web-deploy.md](./web-deploy.md)).

| URL | Purpose |
|-----|---------|
| `GET /` | Pure-API status JSON: `{"status":"ok","service":"muqtaren-vpn","mode":"pure-api"}` |
| `GET /api/health` | App JSON: `{"status":"ok","service":"muqtaren-vpn"}` |
| `GET /up` | Laravel framework health |
| `POST /api/admin/auth/login` | Admin Sanctum token (`['admin']` ability; `403` for non-admin users; `throttle:admin-login`) |
| `GET /api/admin/*` | JSON operator APIs consumed server-side by the `admin.vpn.muqtaren.com` BFF (`SecurityHeaders` adds `Cache-Control: no-store` and `X-Robots-Tag: noindex, nofollow`) |

```bash
curl -sS "https://vpn.api.muqtaren.com/"
curl -sS "https://vpn.api.muqtaren.com/api/health"
curl -sS -o /dev/null -w "%{http_code}\n" "https://vpn.api.muqtaren.com/up"
```

---

## 5. HTTPS Sanctum / API auth smoke

Sanctum **Bearer** tokens (mobile): `POST /api/login` → `GET /api/me` with `Authorization: Bearer <token>`.

Automated (from a machine that can reach the App Host):

```bash
export APP_BASE_URL=https://vpn.api.muqtaren.com
# optional: SMOKE_USERNAME / SMOKE_PASSWORD
./scripts/app-host/smoke-https.sh
# Customer path through export-profile (Android Connect is device-only):
./scripts/app-host/smoke-e2e-customer.sh
```

Android register → purchase → Connect: [android-e2e-checklist.md](./android-e2e-checklist.md).

Manual equivalent:

```bash
# 1) Health
curl -sS "$APP_BASE_URL/api/health"

# 2) Register (once) + login
curl -sS -X POST "$APP_BASE_URL/api/login" \
  -H 'Accept: application/json' -H 'Content-Type: application/json' \
  -d '{"username":"YOUR_USER","password":"YOUR_PASS"}'
# → {"token":"...","user":{...}}

# 3) Authenticated me
curl -sS "$APP_BASE_URL/api/me" \
  -H "Authorization: Bearer TOKEN" -H 'Accept: application/json'

# 4) Logout then confirm 401
curl -sS -X POST "$APP_BASE_URL/api/logout" -H "Authorization: Bearer TOKEN"
```

Health-only (no user create): `SMOKE_SKIP_AUTH=1 ./scripts/app-host/smoke-https.sh`.

After smoke, delete the disposable smoke user from the DB/Admin if created on a shared environment.

---

## 6. Wire PanelGateway to live Marzban

With App Host `.env` set to `MARZBAN_BASE_URL=https://marzban.muqtaren.com` and valid admin credentials:

1. Optional Marzban API smoke (VPN Host): `scripts/marzban/smoke-api.sh` — see [marzban-vpn-host.md](./marzban-vpn-host.md).
2. Purchase via API; confirm Marzban user `mq_{id}` — see [panel-gateway.md](./panel-gateway.md).

Do **not** run Marzban install steps from this runbook; do **not** bind Laravel into the Marzban container.

---

## 7. Wire Wasender OTP + SMS Bridge (live credentials)

1. Set `WASENDER_API_KEY` (and optional URL/TTL) on App Host `.env`. Binding: `HttpWasenderClient` whenever `APP_ENV` is not `testing`. Details: [wasender-otp.md](./wasender-otp.md).
2. OTP smoke (needs handset + Connected Wasender session):

   ```bash
   export APP_BASE_URL=https://vpn.api.muqtaren.com
   export SMOKE_USERNAME=… SMOKE_PASSWORD=… SMOKE_PHONE=01XXXXXXXXX
   ./scripts/app-host/smoke-wasender-otp.sh
   ```

3. Create Payment Gateway(s) with strong `webhook_secret`. Configure the Egypt Android SMS Forwarder. Details: [sms-bridge-egypt.md](./sms-bridge-egypt.md).
4. Webhook smoke with a captured EGP fixture (no real transfer required):

   ```bash
   export APP_BASE_URL=https://vpn.api.muqtaren.com
   export SMS_WEBHOOK_SECRET='…'   # never commit
   ./scripts/app-host/smoke-sms-webhook.sh
   ```

5. Rotate keys/secrets via [secrets-rotation.md](./secrets-rotation.md) when leaked or sessions change.

---

## 8. Operator checklist (acceptance)

- [ ] App Host site/VPS created **without** modifying unrelated aaPanel sites or Marzban
- [ ] Production `.env` filled from `.env.example` (including `MARZBAN_*` + `WASENDER_*`); secrets not in git
- [ ] `GET https://<app-host>/api/health` → 200 + `status=ok`
- [ ] `GET https://<app-host>/admin` (or `/admin/login`) serves Admin UI; non-admins rejected
- [ ] `scripts/app-host/smoke-https.sh` passes Sanctum login/me/logout
- [ ] `MARZBAN_BASE_URL` points at VPN Host HTTPS URL
- [ ] Wasender session Connected; OTP smoke documented/executed ([wasender-otp.md](./wasender-otp.md))
- [ ] SMS webhook verified with fixture or real SMS ([sms-bridge-egypt.md](./sms-bridge-egypt.md))

---

## 9. Repo files

| Path | Role |
|------|------|
| `apps/api/.env.example` | Required keys (incl. production + `MARZBAN_*` + `WASENDER_*`) |
| `deploy/app-host/deploy.sh` | Composer, migrate, caches |
| `deploy/app-host/nginx-site.conf.example` | Nginx TLS site sample |
| `scripts/app-host/smoke-https.sh` | Public HTTPS + Sanctum smoke |
| `scripts/app-host/smoke-wasender-otp.sh` | Live OTP request/verify smoke |
| `scripts/app-host/smoke-sms-webhook.sh` | SMS webhook fixture smoke |
| `docs/ops/wasender-otp.md` | Wasender env + OTP curl path |
| `docs/ops/sms-bridge-egypt.md` | Egypt forwarder + webhook samples |
| `docs/ops/app-host-deploy.md` | This runbook |
| `docs/ops/cicd.md` | GitHub Actions CI/CD (MUQTAREN allowlisted deploy) |
| `deploy/muqtaren/remote-deploy.sh` | Server-side CD entrypoint |
