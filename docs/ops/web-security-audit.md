# MUQTAREN VPN Web & Pure-API Security Audit Report

> **Scope:** `apps/web` (`vpn.muqtaren.com`, `admin.vpn.muqtaren.com`) and `apps/api` (`vpn.api.muqtaren.com`).  
> **Standard:** MUQTAREN `security-audit` & `laravel-security` pre-launch checklist (Ticket 34 / Issue #43).

---

## 1. Content Security Policy (CSP) & HTTP Security Headers

### `apps/web` (`apps/web/middleware.ts` + `apps/web/lib/security-headers.ts`)
- **Per-request nonce CSP**: Middleware generates a fresh 128-bit cryptographic nonce (`crypto.getRandomValues`) on every request, attaches `x-nonce` + `content-security-policy` to request headers (consumed natively by Next.js 15 App Router SSR script tags, while static first-party `<Script src="/theme-init.js" />` loads under `'self'`), and sets `Content-Security-Policy` on all responses:
  - `default-src 'self'`
  - `script-src 'self' 'nonce-<nonce>'` (`'unsafe-eval'` strictly gated to `NODE_ENV !== 'production'`)
  - `style-src 'self' 'unsafe-inline'`
  - `img-src 'self' data: blob:` (local assets + local QR DataURLs only; zero external CDNs)
  - `font-src 'self'` (vendored Tajawal + Inter only)
  - `connect-src 'self'` (browser never calls Laravel cross-origin; all mutations flow through `/api/*` BFF handlers)
  - `media-src 'self'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`
  - `upgrade-insecure-requests` enabled in HTTPS production (`!isDev && isHttps`).
- **Additional headers**:
  - `X-Frame-Options: DENY`
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=()`
  - `X-Robots-Tag: noindex, nofollow` on `/portal`, `/login`, `/register`, `/auth/*`, `/admin`, `/api/*`, and any request targeting `admin.vpn.muqtaren.com`.

### `apps/api` (`apps/api/app/Http/Middleware/SecurityHeaders.php`)
- All API responses emit `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy: camera=(), microphone=(), geolocation=()`.
- Admin API routes (`/api/admin`, `/api/admin/*`) additionally emit `Cache-Control: no-store, no-cache, must-revalidate, private`, `Pragma: no-cache`, and `X-Robots-Tag: noindex, nofollow`.

---

## 2. Authentication, Cookie Flags & Zero-Secret Storage

- **Zero `localStorage` tokens**: Only non-sensitive UI theme preference (`mq-theme`) uses browser storage. Customer and admin Sanctum Bearer tokens stay strictly server-side inside AES-256-GCM encrypted `HttpOnly`, `SameSite=Lax`, `Path=/`, `Secure` (production) cookies (`mq_customer_session` and `mq_admin_session`) managed in [`apps/web/lib/session.ts`](../../apps/web/lib/session.ts).
- **Host Isolation**: [`apps/web/lib/host-routing.ts`](../../apps/web/lib/host-routing.ts) separates customer (`vpn.muqtaren.com`) and operator (`admin.vpn.muqtaren.com`) traffic; cross-surface requests return HTTP `404`.
- **Origin / CSRF Protection**: BFF mutating routes validate same-origin `Origin`/`Host` headers via [`apps/web/lib/customer-auth-bff.ts`](../../apps/web/lib/customer-auth-bff.ts) and [`apps/web/lib/portal-bff.ts`](../../apps/web/lib/portal-bff.ts) and clean URL redirects through [`apps/web/lib/safe-redirect.ts`](../../apps/web/lib/safe-redirect.ts).
- **Admin Privilege Boundary**: `POST /api/admin/auth/login` verifies `is_admin` before issuing a `['admin']`-scoped Sanctum token and returns `403` to standard users; `api/admin/*` enforces `auth:sanctum`, `abilities:admin`, and `admin` middleware.

---

## 3. CORS, OAuth Allowlist & Rate Limits (`apps/api`)

- **CORS (`apps/api/config/cors.php`)**: Explicitly restricts allowed origins to `FRONTEND_URL` (`https://vpn.muqtaren.com`), `ADMIN_FRONTEND_URL` (`https://admin.vpn.muqtaren.com`), and configured local origins; `supports_credentials = false` without wildcard `*`.
- **Google OAuth Redirect Allowlist**: `GET /api/auth/google/redirect` and `POST /api/auth/google/exchange` validate `redirect_uri` against `GOOGLE_ALLOWED_REDIRECT_URIS` (exact scheme/host/path match) before generating or exchanging authorization codes.
- **Rate Limiters (`apps/api/app/Providers/AppServiceProvider.php`)**:
  - `public-catalog`: 60/min per IP (`GET /api/packages`, `GET /api/releases/latest`)
  - `admin-login`: 10/min per IP (`POST /api/admin/auth/login`)
  - `recharges`: 10/min per user/IP (`POST /api/recharges`)
  - `export-profile`: 20/min per user/IP (`GET /api/export-profile`, `GET /api/entitlements/active/export`)
  - Plus auth/OTP throttles verified across customer feature tests.

---

## 4. Dependency Vulnerability Audits

- **`composer audit` (`apps/api`)**: Verified **clean** (`No security vulnerability advisories found`).
- **`npm audit --omit=dev` (`apps/web`)**: Reports 2 transitive advisories (1 moderate + 1 high across `next` / `postcss <=8.5.22`: `GHSA-qx2v-qp2m-jg93`, `GHSA-6g55-p6wh-862q`, `GHSA-fxqj-rqcc-2cmp`, `GHSA-r28c-9q8g-f849`) nested inside `node_modules/next/node_modules/postcss`. Next.js runs `postcss` exclusively at build time on first-party stylesheets and never parses untrusted user-supplied CSS at runtime; upgrading requires a major framework jump (`next@16.4.6`). Accepted for v1 launch and tracked for Next.js major-version maintenance.
