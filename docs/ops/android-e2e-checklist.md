# Android E2E — register → purchase → Connect

> **Issue:** [#22](https://github.com/Sayedmo7i/miqtarin-VPN/issues/22) (epic [#18](https://github.com/Sayedmo7i/miqtarin-VPN/issues/18))  
> **App Host:** `https://vpn.api.muqtaren.com`  
> **VPN Host / Marzban:** `https://marzban.muqtaren.com` (VLESS Reality SNI `ea.com`)  
> **Connect path:** package Connection Profile → `GET /api/export-profile` → sing-box (`apps/mobile/docs/CONNECT.md`)

A tester can register/login, fund and purchase a Package, then Connect inside the Flutter app on Android using the live API and Marzban-backed profile.

---

## 1. Point the mobile app at App Host

| Target | `API_BASE_URL` (no trailing slash; include `/api`) |
|--------|-----------------------------------------------------|
| **Production (default)** | `https://vpn.api.muqtaren.com/api` |
| Local `php artisan serve` (desktop) | `http://127.0.0.1:8000/api` |
| Local API from Android emulator | `http://10.0.2.2:8000/api` |

Constants live in `apps/mobile/lib/core/config/api_config.dart` (`ApiConfig.productionBaseUrl`, …).  
`flutter run` / APK builds **default to production** when `API_BASE_URL` is unset.

```bash
cd apps/mobile
flutter pub get

# Production E2E (default — omit dart-define or set it explicitly)
flutter run -d <android-device> \
  --dart-define=API_BASE_URL=https://vpn.api.muqtaren.com/api

# Local API on emulator
flutter run -d emulator-5554 \
  --dart-define=API_BASE_URL=http://10.0.2.2:8000/api
```

iOS/Windows project files are unchanged; the same `--dart-define` works for those targets if needed.

---

## 2. Happy-path checklist (device)

Prerequisites: Android device or emulator with SDK; network reachability to App Host; **at least one Package** in the Admin catalog (`GET /api/packages` → non-empty `data`) with a valid Connection Profile (host/port/security/SNI aligned with Marzban Reality / `ea.com`). An empty live catalog blocks purchase until an admin seeds packages.

| # | Step | Expected |
|---|------|----------|
| 1 | Open app → **تسجيل** (register) or **دخول** (login) | Lands in customer shell; session token stored |
| 2 | **المحفظة** → create recharge (amount ≥ cheapest package) | Pending recharge created |
| 3 | Fund wallet | Admin approves recharge **or** SMS Bridge auto-approve (Wasender — epic follow-up #23). Balance updates |
| 4 | **المتجر** → purchase a Package | Entitlement `active` (or first active / rest queued) |
| 5 | **الاستحقاقات** | Shows active package |
| 6 | **اتصال** → Connect | Android VPN permission prompt; tunnel starts via sing-box |
| 7 | Confirm traffic / disconnect | Proxy state connected; Disconnect stops VPN |

API-only rehearsal (no VPN permission):  
`APP_BASE_URL=https://vpn.api.muqtaren.com ./scripts/app-host/smoke-e2e-customer.sh`  
(see §4). That script stops at a valid `export_profile` VLESS URI — Connect itself is **device-only**.

---

## 3. Connect uses package profile / sing-box

1. Connect taps call `VpnConnectService.connect()` (`apps/mobile/lib/core/vpn/vpn_connect_service.dart`).
2. Service loads `GET /api/export-profile` (Active Entitlement → Package Connection Profile → VLESS URI).
3. URI is parsed and persisted for the tunnel core (`VpnProfileActivator` + `flutter_sing_box`).
4. Android: `FlutterSingBox.startVpn()` → system `VpnService` permission, then foreground VPN.

Details: [apps/mobile/docs/CONNECT.md](../../apps/mobile/docs/CONNECT.md).

---

## 4. Automated / scripted slice

| Layer | How | Covers |
|-------|-----|--------|
| Unit / widget | `cd apps/mobile && flutter test` | ApiConfig defaults, Connect service 404→Arabic, profile activator |
| App Host auth smoke | `APP_BASE_URL=https://vpn.api.muqtaren.com ./scripts/app-host/smoke-https.sh` | health + Sanctum register/login/me |
| Customer commerce → profile | `APP_BASE_URL=https://vpn.api.muqtaren.com ./scripts/app-host/smoke-e2e-customer.sh` | register → packages → (optional funded purchase) → export-profile |
| Device Connect | Manual on Android (§2 step 6–7) | VPN permission + sing-box tunnel |

### Funding the smoke purchase

`smoke-e2e-customer.sh` creates a disposable user. Purchase needs wallet balance:

1. **Admin token (recommended for ops):** set `SMOKE_ADMIN_TOKEN` to a Sanctum token for an admin user. The script creates a recharge and `POST /api/admin/recharges/{id}/approve`.
2. **Pre-funded account:** set `SMOKE_USERNAME` / `SMOKE_PASSWORD` to an existing funded tester; skip register if login works.
3. **Skip purchase:** `SMOKE_SKIP_PURCHASE=1` — still verifies packages list + that `export-profile` returns 404 without entitlement (failure-mode check).

Never commit admin passwords or long-lived tokens.

---

## 5. Failure modes

| Situation | What the tester sees | Notes |
|-----------|----------------------|--------|
| **No active entitlement** | Connect / export: Arabic `لا يوجد اشتراك نشط للاتصال` (API 404 `No active entitlement.`) | Buy a package first; queued-only users cannot Connect until active |
| **Insufficient wallet** | Store purchase rejected | Fund via recharge + approve / SMS Bridge |
| **Marzban / panel down** | Purchase that needs panel sync fails; Admin ops `panel-sync` may show `last_panel_sync_error` | App Host commerce stays up (ADR 0011); fix VPN Host / `MARZBAN_*` on App Host — see [panel-gateway.md](./panel-gateway.md) |
| **Export OK but tunnel dead** | Connect may start VPN yet traffic fails | Profile host/port/SNI mismatch or inbound down on Marzban (SNI `ea.com`); verify inbounds runbook |
| **VPN permission denied** | Arabic permission message | Grant VPN in Android system dialog / settings |
| **Wrong API base** | Login/register network errors | Confirm `API_BASE_URL` → `https://vpn.api.muqtaren.com/api` |

---

## 6. Device-only steps (no emulator in CI)

This environment may lack an Android SDK/emulator. Deliverables that still apply:

- Configurable production default (`ApiConfig`)
- This checklist + CONNECT doc
- `smoke-e2e-customer.sh` for API path through export-profile

Operator must run §2 steps 6–7 on a physical device or local emulator to sign off Connect.

---

## Related ops

- App Host deploy: [app-host-deploy.md](./app-host-deploy.md)
- PanelGateway / Marzban: [panel-gateway.md](./panel-gateway.md)
- Marzban VPN Host: [marzban-vpn-host.md](./marzban-vpn-host.md)
