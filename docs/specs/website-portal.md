# MUQTAREN VPN — Web Platform, Export Profile Storefront & Pure-API Spec

Synthesized from `docs/WEBSITE-PLAN.md`, `GLOSSARY.md`, and ADRs `0017`–`0019`.

## Problem Statement

Customers in Egypt currently have no public website at `https://vpn.muqtaren.com/` to discover MUQTAREN VPN, compare Packages in EGP, download verified Android or Windows installers, or purchase and retrieve an Export Profile (`vless://`, subscription link, QR code) from the web for iOS and third-party clients. At the same time, `https://vpn.api.muqtaren.com/` mixes Blade HTML pages (`welcome.blade.php` and `/admin/*`) with API endpoints instead of operating as a pure stateless JSON API, and Admin operations lack a dedicated, origin-isolated console.

## Solution

Split the web platform into three clearly bounded origins:
1. **`https://vpn.muqtaren.com/` (`apps/web`)**: A kinetic, Arabic-first (RTL), light/dark MUQTAREN-branded Next.js website featuring a motion-rich Landing Page, live Package & Export Profile Storefront, Managed App Download Center with SHA-256 verification, Setup Guides, and an authenticated Customer Web Portal (Wallet recharge via Vodafone Cash / InstaPay SMS Bridge, Package purchase, Entitlement queue tracking, and Export Profile QR/URI delivery).
2. **`https://admin.vpn.muqtaren.com/` (`apps/web` admin host)**: An origin-isolated Admin Console routed by hostname in Next.js middleware (protected by Cloudflare Zero Trust and Admin Sanctum abilities) for managing KPIs, Recharge approvals, SMS logs, Packages, App Releases, Accounts, and Marzban Panel sync.
3. **`https://vpn.api.muqtaren.com/` (`apps/api`)**: A pure JSON API serving `/api/*` and `/up`, adding public read endpoints (`/api/public/packages`, `/api/public/releases`) and missing Admin JSON endpoints (`/api/admin/auth/*`, `/api/admin/dashboard`, `/api/admin/accounts`, `/api/admin/releases`) before retiring all Blade web views.

## User Stories

1. As a Visitor in Egypt, I want an energetic, animated Arabic RTL landing page at `https://vpn.muqtaren.com/`, so that I immediately understand how MUQTAREN VPN replaces manual config-pasting with one-tap protection and clear EGP pricing.
2. As a Visitor, I want to toggle smoothly between Light (`Canvas`) and Dark (`Obsidian`) modes without contrast failures, so that I can browse comfortably day or night.
3. As a Visitor, I want to browse all active Packages with traffic quota, validity days, concurrent connection limits, and EGP prices before logging in, so that I can choose the right Package first.
4. As a Visitor, I want an interactive Package & device calculator, so that I can estimate which Package fits my concurrent devices and monthly usage.
5. As a Visitor, I want to download the Android `.apk` and Windows `.exe`/`.msix` installers with version number, file size, release notes, GitHub Releases mirror, and SHA-256 checksum, so that I can verify file integrity before installing.
6. As an iOS Visitor, I want clear download links for `v2raytun` / `Streisand` and instructions linking directly to Export Profile in the web portal, so that I can connect without an App Store MUQTAREN VPN build.
7. As a Visitor, I want step-by-step Arabic guides (Vodafone Cash / InstaPay recharge, Export Profile import on iOS/NetMod/v2rayNG, SHA-256 verification), so that I can self-serve without support friction.
8. As a Customer, I want to register and log in on the web via username/password or Google OAuth, so that I use the exact same Account across web and mobile apps.
9. As a Customer, I want to bind and verify my Egyptian phone number via Wasender WhatsApp OTP on the web portal, so that my Vodafone Cash transfers match automatically.
10. As a Customer, I want my web session stored inside an `HttpOnly`, `Secure`, `SameSite=Lax` BFF cookie rather than `localStorage`, so that XSS cannot steal my Sanctum token.
11. As a Customer, I want to see my current EGP Wallet balance and Recharge Request history on `/portal`, so that I know when my top-up is credited.
12. As a Customer, I want to submit a Recharge Request for Vodafone Cash or InstaPay on `/portal`, so that SMS Bridge or Admin can approve it.
13. As a Customer, I want to purchase a Package from my Wallet balance directly on the web, so that an Active or Queued Entitlement is created immediately.
14. As a Customer, I want to view my Active Entitlement and Queued Entitlements timeline on `/portal`, so that I know remaining quota, expiry, and queued renewals.
15. As a Customer with an Active Entitlement, I want to view, copy, and scan a QR code of my Export Profile (`vless://` / subscription string) on `/portal`, so that I can connect from iOS or third-party clients immediately after buying.
16. As an Admin, I want to log into `https://admin.vpn.muqtaren.com/` using a dedicated Admin session cookie (`mq_admin_session`) separate from customer cookies, so that operator privileges are isolated from public web origins.
17. As an Admin, I want to view operational KPIs (pending recharges, SMS bridge health, Marzban sync status) via JSON API in the Next.js Admin Console, so that daily operations do not depend on Laravel Blade.
18. As an Admin, I want to create, edit, activate, and deactivate App Releases (platform, version, primary URL, mirror URL, file size, SHA-256, release notes), so that `/download` always serves verified builds.
19. As an Admin, I want to approve or reject pending Recharge Requests, inspect SMS logs, manage Packages and Connection Profiles, and browse Customer Accounts from `admin.vpn.muqtaren.com`, so that all admin workflows reach full parity with the retired Blade UI.
20. As an operator, I want `https://vpn.api.muqtaren.com/` to serve zero HTML/Blade pages after cutover, so that the API host has a minimal attack surface and clean CORS/rate-limit boundaries.

## Implementation Decisions

- **Monorepo Layout**: Add `apps/web` (Next.js App Router, TypeScript, Tailwind CSS) alongside `apps/api` and `apps/mobile`; store shared official brand assets in root `assets/brand/` and copy into `apps/web` static public assets at build/setup time.
- **Host-Based Origin Isolation**: Next.js middleware inspects `Host` to route `vpn.muqtaren.com` to public/customer routes and `admin.vpn.muqtaren.com` exclusively to admin routes; cross-host path access returns 404/redirect.
- **BFF Session Security**: Customer and Admin Sanctum tokens live server-side inside encrypted `HttpOnly`, `Secure`, `SameSite=Lax` cookies via Next.js BFF Route Handlers (`mq_customer_session` and `mq_admin_session`). Browser client components never receive raw Sanctum tokens.
- **Public API Contracts (`apps/api`)**:
  - `GET /api/public/packages`: returns active `Package` records with public commerce attributes only (no internal Panel secrets).
  - `GET /api/public/releases`: returns the latest active `AppRelease` per platform (`android`, `windows`, `ios_guide`) plus recent changelog entries.
- **Admin JSON API Contracts (`apps/api`)**:
  - `POST /api/admin/auth/login` (enforces `is_admin` + `throttle:admin-login`, issues token with `['admin']` ability) and `POST /api/admin/auth/logout`.
  - `GET /api/admin/dashboard` (KPI summary matching prior `DashboardWebController`).
  - `GET /api/admin/accounts` (paginated customer accounts, wallet balances, active/queued entitlements).
  - `apiResource /api/admin/releases` (`AppRelease` schema: `platform`, `version`, `download_url`, `mirror_url`, `sha256` 64-hex validation, `file_size_bytes`, `release_notes`, `is_active`, `published_at`).
  - Enforce `abilities:admin` on all `/api/admin/*` routes and restrict `GoogleAuthController` callback redirects via an explicit environment allowlist.
- **Pure-API Cutover**: After `admin.vpn.muqtaren.com` passes parity and E2E verification, retire Blade Admin views and `welcome.blade.php` from `apps/api` so `/` on `vpn.api.muqtaren.com` returns JSON status or redirects cleanly.
- **Motion & UI Governance (`muqtaren-brand` + 29 UI Sources)**:
  - Single runtime core (`shadcn/ui` + Radix UI + Lucide `24×24` stroke-width `1.75px` + Tailwind CSS + Framer Motion / CSS transitions).
  - Motion grammar: GPU-composited `opacity`/`transform` animations, `cubic-bezier(0.16, 1, 0.3, 1)` sharp easing, zero bounce, mandatory `@media (prefers-reduced-motion: reduce)` fallbacks, and local vendoring (no runtime CDNs).
  - Each ticket selects at most 3 component/motion pattern sources from the 29 user-specified sites (re-themed to `--mq-*`, RTL logical CSS, Tajawal/Inter fonts, free-tier MIT/Apache/ISC only), while lookup/reference libraries (`Tabler`, `Icônes`, `getcssscan`, `Untitled UI` free, `Align UI`, `Ant`, `MUI`, `Chakra`, `Mantine`, `daisyUI`, `Flowbite`) supply visual/structural patterns ported into the core stack without mixing conflicting runtime frameworks.
- **Official Brand Typography Caveat**: `logo-horizontal.svg` and `logo-horizontal-white.svg` use live `<text>` nodes (`Tajawal-Bold`, `Inter18pt-Bold`), requiring local `Tajawal` and `Inter` font preloading in `apps/web` and using `logo-horizontal.png` / `logo-horizontal-white.png` for OG cards and non-font SVG contexts.

## Testing Decisions

- **API & Auth Seams (`apps/api` — PHPUnit)**: Test external HTTP contracts for `/api/public/packages`, `/api/public/releases`, `/api/admin/{auth,dashboard,accounts,releases}`, `abilities:admin` rejection on customer tokens, Google OAuth redirect allowlist rejection, and pure-API routes after Blade cutover (with `PanelGateway` faked).
- **BFF & Host-Routing Seams (`apps/web` — Vitest/Playwright)**: Verify Next.js BFF login/logout sets `HttpOnly` cookies, rejects missing `Origin` on mutations, blocks `admin` routes on `vpn.muqtaren.com` host, and blocks `customer` pages on `admin.vpn.muqtaren.com`.
- **Browser E2E & Visual Craft Seams (Playwright + `impeccable`)**: Verify Arabic RTL rendering, Light + Dark theme contrast and zero broken images, reduced-motion compliance, full Customer flow (Register/Login → Wallet Recharge → Package Purchase → Export Profile QR/URI copy), Download SHA-256 display, and Admin CRUD parity before Blade removal.

## Out of Scope

- Native iOS VPN tunnel client (iOS continues via Export Profile into `v2raytun` / `Streisand`).
- Guest checkout without an Account/Wallet.
- Multi-currency pricing or non-Egypt markets.
- Paid UI Pro component tiers (`Untitled UI Pro`, `Align UI Pro`, `shadcn Pro`, `Flowbite Pro`).

## Further Notes

- Ticket breakdown lives in `.scratch/muqtaren-web/issues/` (Tickets 25–34, continuing sequentially after closed Ticket 24 / `#29`) and is slated for GitHub Issues under a new post-MVP Web Platform Epic once approved by the user.
- All `apps/web` browser artifacts must pass CSP verification (no inline un-nonced scripts, no runtime CDN calls).
