# MUQTAREN VPN — settled decisions (grilling)

Last updated: 2026-12-01  
Status: planning — spec + ticket breakdown in progress.

| ID | Decision | ADR |
|---|---|---|
| D1 | Own VPS + self-hosted Panel (not wholesale MVP) | [0001](adr/0001-own-vps-not-wholesale.md) |
| D2 | Package = traffic + duration + concurrent connections | GLOSSARY |
| D3 | Concurrent sessions, not device registry | [0002](adr/0002-concurrent-connections-not-device-registry.md) |
| D4 | Android + Windows in-app; iOS = Export Profile only | [0003](adr/0003-platforms-android-windows-ios-export.md) |
| D5 | SMS Bridge → Wallet credit (+ Admin manual fallback) | [0004](adr/0004-sms-bridge-wallet-recharge.md) |
| D6 | Wallet → Store Purchase → Entitlement → Connect | [0005](adr/0005-wallet-then-store-purchase.md) |
| D7 | Product name: **MUQTAREN VPN** | [0006](adr/0006-product-name-muqtaren-vpn.md) |
| D8 | Entitlements queue (one Active) | [0007](adr/0007-entitlement-queue.md) |
| D9 | Each Package owns Connection Profile | [0008](adr/0008-package-owns-connection-profile.md) |
| D10 | Auth: username/password, email, phone WhatsApp OTP, Google | [0009](adr/0009-auth-and-wasender.md) |
| D11 | WasenderAPI for OTP/alerts/notifications | [0009](adr/0009-auth-and-wasender.md) |
| D12 | Flutter clients + Laravel API/Admin | [0010](adr/0010-flutter-laravel-stack.md) |
| D13 | App Host (aaPanel) ≠ VPN Host (Marzban) | [0011](adr/0011-split-app-host-and-vpn-host.md) |
| D14 | Marzban as Panel; custom Admin = Laravel | [0012](adr/0012-marzban-as-vpn-panel.md) |
| D15 | Egypt only, Egyptian Arabic identity | [0013](adr/0013-egypt-only-locale.md) |
| D16 | One Marzban user per Account | [0014](adr/0014-one-marzban-user-per-account.md) |
| D17 | EGP only | [0015](adr/0015-egp-wallet-only.md) |
| D18 | flutter_sing_box client engine | [0016](adr/0016-flutter-sing-box-client-engine.md) |
| D19 | Separate `apps/web` (Next.js) on `vpn.muqtaren.com` | [0017](adr/0017-nextjs-web-portal-and-storefront.md) |
| D20 | Web Store + Export Profile & Admin App Releases | [0018](adr/0018-web-export-profile-and-managed-releases.md) |
| D21 | `vpn.api.muqtaren.com` pure JSON API; Admin on `admin.vpn.muqtaren.com` | [0019](adr/0019-pure-api-and-isolated-admin-domain.md) |

## Settled Hostnames & Deferred Content

- **Public Web & Customer Portal**: `https://vpn.muqtaren.com/` (`apps/web`)
- **Pure JSON API**: `https://vpn.api.muqtaren.com/` (`apps/api`)
- **Isolated Admin Console**: `https://admin.vpn.muqtaren.com/` (`apps/web` admin route group)
- **Deferred (not blocking architecture)**: First Package catalog prices — Admin content.
