# MUQTAREN VPN

Monorepo scaffold for the MUQTAREN VPN product (Egypt-focused; VPN features come later).

| Path | Stack |
|------|--------|
| `apps/api` | Laravel API (PHP 8.3+) |
| `apps/mobile` | Flutter app (`com.muqtaren.vpn`) |

Brand tokens and visual identity: see the **muqtaren-brand** skill in this repo (placeholder until design is applied).

---

## English — Run locally

### API (`apps/api`)

**Requirements:** PHP 8.3+, Composer

```bash
cd apps/api
composer install   # first time
cp .env.example .env # if .env missing; key is generated on create-project
php artisan serve
```

- Health (JSON): `GET http://127.0.0.1:8000/api/health` → `{"status":"ok","service":"muqtaren-vpn"}`
- Laravel built-in check: `GET http://127.0.0.1:8000/up`
- **Production App Host** (aaPanel site or separate VPS, separate from Marzban): [`docs/ops/app-host-deploy.md`](docs/ops/app-host-deploy.md) · smoke: `scripts/app-host/smoke-https.sh`

### Mobile (`apps/mobile`)

**Requirements:** Flutter SDK (stable). On this machine SDK may live at `/opt/flutter` — add to `PATH`:

```bash
export PATH="/opt/flutter/bin:$PATH"
```

```bash
cd apps/mobile
flutter pub get
flutter run -d windows   # Windows desktop (enabled in project)
# Production App Host (default): https://vpn.api.muqtaren.com/api
# Android vs live API:
#   flutter run -d <android-device> --dart-define=API_BASE_URL=https://vpn.api.muqtaren.com/api
# Local API on emulator:
#   flutter run --dart-define=API_BASE_URL=http://10.0.2.2:8000/api
```

Auth screens call `POST /api/register`, `POST /api/login`, and `GET /api/me`. Default API base is the live App Host (`https://vpn.api.muqtaren.com/api`); override with `--dart-define=API_BASE_URL=...` (see `apps/mobile/lib/core/config/api_config.dart`). Tokens are stored with `flutter_secure_storage`.

After login, the app tabs cover **wallet** (`GET /api/wallet`, `POST /api/recharges`), **store** (`GET /api/packages`, `POST /api/store/purchase`), and **entitlements** (`GET /api/entitlements`). Android E2E checklist: [`docs/ops/android-e2e-checklist.md`](docs/ops/android-e2e-checklist.md).

**Android debug build** (when SDK is installed):

```bash
cd apps/mobile
flutter build apk --debug
```

If the Android SDK is missing, `flutter doctor` will report it; the project still resolves dependencies with `flutter pub get`.

---

## العربية — التشغيل المحلي

### الواجهة البرمجية `apps/api`

```bash
cd apps/api
composer install
php artisan serve
```

التحقق: `http://127.0.0.1:8000/api/health`

### تطبيق الجوال `apps/mobile`

```bash
cd apps/mobile
flutter pub get
flutter run -d windows
```

لبناء Android (يتطلب Android SDK): `flutter build apk --debug`

---

## Repo layout

```
apps/
  api/      # Laravel
  mobile/   # Flutter (Android, iOS, Windows)
```