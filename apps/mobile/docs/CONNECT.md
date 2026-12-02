# In-app Connect (flutter_sing_box)

## API base URL

Default (production App Host): `https://vpn.api.muqtaren.com/api` — see `lib/core/config/api_config.dart`.  
Override: `flutter run --dart-define=API_BASE_URL=...`  
Full Android E2E checklist (register → purchase → Connect): [`docs/ops/android-e2e-checklist.md`](../../../docs/ops/android-e2e-checklist.md).

## Flow

1. Customer taps **اتصال** on the Connect tab.
2. App calls `GET /api/export-profile` (Active Entitlement → Package Connection Profile → VLESS URI).
3. URI is parsed via `flutter_sing_box` (`SingBoxConfigProvider`) and written to `CoreStorage` (`using_config.json`).
4. **Android:** `FlutterSingBox.startVpn()` — system VPN permission prompt via `VpnService.prepare`, then foreground VPN service.
5. **Windows:** Ensure `clash_sing_helper` service is installed (UAC once), then `startVpn()` via helper HTTP API (TUN default; system proxy optional via `CsSettingsStorage.proxyMode`).

## Failure modes (Connect)

| Cause | User-facing (AR) / API |
|-------|-------------------------|
| No active entitlement | `لا يوجد اشتراك نشط للاتصال` (HTTP 404) |
| Profile fetch/parse failure | Load/parse Arabic errors from `VpnErrorMessages` |
| Marzban down at purchase | Purchase fails (panel sync); existing export may still return a URI if entitlement already synced |
| VPN permission denied | Android settings / permission Arabic message |

## Android SDK / emulator

- VPN permissions and `VpnService` are merged from the plugin manifest; the app adds `INTERNET`.
- A full Android SDK + emulator is required to exercise connect end-to-end. CI/Linux builds only prove **analyzer + unit/widget tests** unless the Android SDK is installed (`flutter analyze`, `flutter test`).
- If the Android SDK is missing locally, use `flutter analyze` and deploy to a device with Android SDK installed.
- API path through export-profile (no VPN UI): `APP_BASE_URL=https://vpn.api.muqtaren.com ./scripts/app-host/smoke-e2e-customer.sh`

## GPL

See repository root `THIRD_PARTY.md` for `flutter_sing_box` (GPL-3.0).