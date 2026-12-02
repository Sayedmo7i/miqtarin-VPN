# Deploy Next.js Web Portal (`vpn.muqtaren.com`) & Isolated Admin (`admin.vpn.muqtaren.com`)

> **Audience:** operator deploying `apps/web` behind Cloudflare SSL (Strict) and Nginx/Node.js.  
> **ADRs:** [0017 — Next.js Web Portal & Storefront](../adr/0017-nextjs-web-portal-and-storefront.md) · [0011 — Split App Host and VPN Host](../adr/0011-split-app-host-and-vpn-host.md)  
> **Related:** [app-host-deploy.md](./app-host-deploy.md) · [web-security-audit.md](./web-security-audit.md)

---

## 1. Host Topology & Isolation

| Hostname | Role | Indexing | Access Control |
|---|---|---|---|
| `https://vpn.muqtaren.com` | Public landing, `/packages`, `/download`, `/guides/*`, customer `/login`, `/register`, `/portal` | Public routes indexed (`sitemap.xml` / `robots.txt`); `/portal`, `/login`, `/register`, `/auth/*` `noindex` | Cloudflare SSL Strict + public rate-limit WAF |
| `https://admin.vpn.muqtaren.com` | Isolated operator Admin Console (`/admin` routes rewritten by `middleware.ts` when host matches) | Strictly `noindex, nofollow` (`X-Robots-Tag` + `robots.txt` `Disallow: /`) | Cloudflare Zero Trust Access (recommended) + Admin Sanctum BFF cookie (`mq_admin_session`) |
| `https://vpn.api.muqtaren.com` | Pure Laravel API (`GET /` returns `mode: "pure-api"`, zero Blade HTML UI) | `noindex` via `X-Robots-Tag` on admin APIs | Bearer Sanctum tokens + explicit CORS origins |

`apps/web` isolates hosts inside [`apps/web/middleware.ts`](../../apps/web/middleware.ts) via `resolveHostOrigin`:
- `vpn.muqtaren.com` blocks `/admin` and `/api/admin/*` with HTTP `404`.
- `admin.vpn.muqtaren.com` rewrites `/` and operator paths to `/admin/*` and returns HTTP `404` for customer routes.

---

## 2. Environment Variables (`apps/web/.env.local` / PM2 / systemd)

```env
NODE_ENV=production
PORT=3000

# Public canonical site URL for sitemap.xml, robots.txt & Open Graph cards
NEXT_PUBLIC_SITE_URL=https://vpn.muqtaren.com

# Private server-side Laravel API origin (BFF fetches only; never exposed to browser)
API_BASE_URL=https://vpn.api.muqtaren.com

# 32+ byte random secret for AES-256-GCM HttpOnly session cookie encryption (customer + admin BFF)
# Generate: openssl rand -base64 32
SESSION_SECRET=<32-byte-secret>

# Optional explicit public hostnames if staging mirrors are used
WEB_CUSTOMER_HOSTS=vpn.muqtaren.com
WEB_ADMIN_HOSTS=admin.vpn.muqtaren.com
```

Never place `SESSION_SECRET`, Sanctum tokens, `GOOGLE_CLIENT_SECRET`, `WASENDER_API_KEY`, or `MARZBAN_*` in `NEXT_PUBLIC_*` variables.

---

## 3. Build & Process Startup (Node 22 LTS)

```bash
cd /www/wwwroot/muqtaren-web/apps/web
npm ci --omit=dev
# If building on host with devDependencies present:
npm ci
npm run build
npm prune --omit=dev
```

Run under systemd or PM2 binding `127.0.0.1:3000`:

```ini
[Unit]
Description=MUQTAREN VPN Next.js Portal
After=network.target

[Service]
Type=simple
User=www-data
WorkingDirectory=/www/wwwroot/muqtaren-web/apps/web
Environment=NODE_ENV=production
Environment=PORT=3000
EnvironmentFile=/www/wwwroot/muqtaren-web/apps/web/.env.production
ExecStart=/usr/bin/node node_modules/.bin/next start -H 127.0.0.1 -p 3000
Restart=always
RestartSec=3

[Install]
WantedBy=multi-user.target
```

---

## 4. Reverse Proxy & Cloudflare Settings

1. **Nginx upstream**: Forward `Host`, `X-Forwarded-Host`, `X-Forwarded-Proto`, and `X-Real-IP` to `127.0.0.1:3000`. Do **not** strip `Content-Security-Policy`, `X-Robots-Tag`, `Set-Cookie`, or `X-Frame-Options` emitted by Next.js middleware.
2. **Cloudflare DNS & SSL**:
   - Orange-cloud proxy enabled for `vpn.muqtaren.com` and `admin.vpn.muqtaren.com`.
   - SSL/TLS mode set to **Full (strict)** with valid origin TLS certificates.
3. **Cloudflare Zero Trust Access (`admin.vpn.muqtaren.com`)**:
   - Create an Access Application for `admin.vpn.muqtaren.com/*` requiring operator email/OTP or IdP verification before requests reach Next.js.
   - Keep `vpn.api.muqtaren.com/api/admin/*` reachable from the `apps/web` server IP (BFF-only proxy) so browsers never call Laravel admin endpoints directly.

---

## 5. Post-Deploy Smoke Checks

```bash
# 1) Public health & sitemap
curl -fsS "https://vpn.muqtaren.com/api/health"
curl -fsS "https://vpn.muqtaren.com/robots.txt"
curl -fsS "https://vpn.muqtaren.com/sitemap.xml" | head -n 30

# 2) CSP & security headers (expect per-request nonce + X-Frame-Options: DENY)
curl -sSI "https://vpn.muqtaren.com/guides" | grep -iE 'content-security-policy|x-frame-options|x-content-type-options|referrer-policy'

# 3) Host isolation + noindex enforcement
curl -sSI "https://vpn.muqtaren.com/admin" | head -n 5                 # Expect 404
curl -sSI "https://vpn.muqtaren.com/portal" | grep -i 'x-robots-tag'    # Expect noindex, nofollow
curl -sSI "https://admin.vpn.muqtaren.com/" | grep -i 'x-robots-tag'    # Expect noindex, nofollow
curl -fsS "https://admin.vpn.muqtaren.com/robots.txt"                   # Expect Disallow: /
```
