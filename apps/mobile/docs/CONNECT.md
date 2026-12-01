# In-app Connect (flutter_sing_box)

## Flow

1. Customer taps **اتصال** on the Connect tab.
2. App calls `GET /api/export-profile` (Active Entitlement VLESS URI).
3. URI is parsed via `flutter_sing_box` (`SingBoxConfigProvider`) and written to `CoreStorage` (`using_config.json`).
4. **Android:** `FlutterSingBox.startVpn()` — system VPN permission prompt via `VpnService.prepare`, then foreground VPN service.
5. **Windows:** Ensure `clash_sing_helper` service is installed (UAC once), then `startVpn()` via helper HTTP API (TUN default; system proxy optional via `CsSettingsStorage.proxyMode`).

## Android SDK / emulator

- VPN permissions and `VpnService` are merged from the plugin manifest; the app adds `INTERNET`.
- A full Android SDK + emulator is required to exercise connect end-to-end. CI/Linux builds only prove **analyzer + unit/widget tests** unless the Android SDK is installed (`flutter analyze`, `flutter test`).
- If the Android SDK is missing locally, use `flutter analyze` and deploy to a device with Android SDK installed.

## GPL

See repository root `THIRD_PARTY.md` for `flutter_sing_box` (GPL-3.0).