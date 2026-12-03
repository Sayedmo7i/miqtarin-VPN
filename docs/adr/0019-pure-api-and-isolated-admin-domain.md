# Pure JSON API on `vpn.api.muqtaren.com` and isolated Admin UI on `admin.vpn.muqtaren.com`

`https://vpn.api.muqtaren.com/` (`apps/api`) serves strictly as a headless JSON API (`/api/*` + `/up`) with all Blade web views (`welcome.blade.php` and `/admin/*` Blade views) retired once `apps/web` parity is verified. The Admin dashboard, Package/Release CRUD, Recharge review, SMS logs, Accounts, and Panel Sync UI move into `apps/web` on an isolated origin (`https://admin.vpn.muqtaren.com/`, optionally gated by Cloudflare Zero Trust) rather than sharing the public customer origin `https://vpn.muqtaren.com/`.

## Considered Options

- **Keep Blade Admin UI in `apps/api` (previous approach)**: Already implemented and tested, but prevented `vpn.api.muqtaren.com` from being a pure stateless JSON API and split frontend craft across Blade and Next.js.
- **Serve Admin at `https://vpn.muqtaren.com/admin`**: Mixes privileged operator sessions onto the public customer origin, widening blast radius if any XSS hits public pages.

## Consequences

- `apps/api` adds JSON endpoints missing from `/api/admin/*` (`dashboard`, `accounts`, `releases`, and admin Sanctum session/ability checks) and drops `web.php` UI routes after cutover.
- `apps/web` routes requests by hostname (`vpn.muqtaren.com` for public/customer routes vs `admin.vpn.muqtaren.com` for Admin routes) with separate `HttpOnly` BFF session cookies (`mq_customer_session` vs `mq_admin_session`).
