# MUQTAREN VPN — Product Spec (MVP)

Synthesized from grilling + ADRs. Domain vocabulary: root `GLOSSARY.md`. Decisions: `docs/DECISIONS.md`.

## Problem Statement

People in Egypt buy VLESS Connection Profiles as opaque codes and paste them into third-party apps (e.g. NetMod). There is no branded app where a Customer can create an Account, top up in EGP via Vodafone Cash / InstaPay, buy a Package, and Connect (or Export on iOS) with fixed per-Package settings without handling raw share links.

## Solution

**MUQTAREN VPN**: Egyptian-Arabic Flutter app (Android + Windows) plus Laravel Admin/API on an existing aaPanel App Host, Marzban on a separate VPN Host. Customers recharge a Wallet via SMS Bridge (Wasender for OTP/alerts), purchase Packages from the Store, hold one Active Entitlement (others Queued), and Connect in-app with that Package’s Connection Profile. iOS uses Export Profile into a third-party client only.

## User Stories

1. As a Customer, I want to register with username and password, so that I have an Account.
2. As a Customer, I want to bind email and phone, so that I can recover access and match Vodafone transfers.
3. As a Customer, I want WhatsApp OTP via Wasender, so that I can verify my phone without SMS OTP fees.
4. As a Customer, I want optional Google sign-in, so that registration is faster.
5. As a Customer, I want to see my Wallet balance in EGP, so that I know what I can buy.
6. As a Customer, I want to create a Recharge Request for Vodafone Cash or InstaPay, so that I can top up after transferring.
7. As a Customer, I want my recharge approved automatically when SMS matches, so that I do not wait on Admin.
8. As a Customer, I want Admin manual approve as fallback, so that failed SMS parse still works.
9. As a Customer, I want to browse Packages in the Store, so that I can pick traffic/duration/devices/settings.
10. As a Customer, I want to Purchase a Package with Wallet balance, so that I get an Entitlement.
11. As a Customer, I want a new Purchase to Queue if I already have an Active Entitlement, so that renewal waits until the current one ends.
12. As a Customer, I want Connect on Android/Windows without pasting codes, so that setup is one tap.
13. As a Customer on iOS, I want Export Profile, so that I can use v2raytun (or similar).
14. As a Customer, I want concurrent connection limits enforced, so that Package rules are fair.
15. As Admin, I want to define Packages with Connection Profile settings, so that each SKU has fixed SNI/host/etc.
16. As Admin, I want to manage Payment Gateways and webhook secrets, so that SMS Bridge works.
17. As Admin, I want to review unmatched Recharge Requests and SMS logs, so that I can resolve edge cases.
18. As Admin, I want Laravel Admin only (not Marzban UI for Customers), so that operations stay branded and simple.
19. As the system, I want one Marzban user per Account, so that queue advances update the same Panel user.
20. As an operator, I want App Host and VPN Host separated, so that commerce stays up if tunnel nodes change.

## Implementation Decisions

- Monorepo: `apps/api` (Laravel) + `apps/mobile` (Flutter) + shared docs already at repo root.
- Laravel: Sanctum API, Socialite Google, Wasender client, SMS webhook, Wallet ledger, Store Purchase, Entitlement queue, `PanelGateway` → Marzban.
- Flutter: Egyptian Arabic RTL, MUQTAREN brand tokens, `flutter_sing_box` for Connect.
- SMS Bridge per `docs/specs/sms-payment-bridge.md`.
- Seams for tests: (1) HTTP API (Customer + webhook + Admin), (2) `PanelGateway` fake for Marzban, (3) Flutter app against mock API / Connect adapter.

## Testing Decisions

- Prefer external behaviour: API feature tests (Pest/PHPUnit) for auth, recharge match, purchase, queue advance; contract tests for `PanelGateway`; widget/integration tests for critical Flutter flows.
- Do not assert Marzban internals; fake the gateway.
- Regex parsers: table-driven unit tests with sample SMS fixtures (AR/EN Vodafone, Banque Misr).

## Out of Scope (MVP)

- Native iOS VPN / Network Extension
- Wholesale reseller APIs
- Multi-currency / non-Egypt markets
- English UI locale
- Device registry (bound devices)
- Stacking remaining GB/days onto Active Entitlement (queue instead)

## Further Notes

Ticket tooling notes live in each ticket under `.scratch/muqtaren-vpn/` after approval. Skills packs are installed for on-demand use; only cite 2–5 relevant skills per ticket.
