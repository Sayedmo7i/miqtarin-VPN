#!/usr/bin/env bash
# MUQTAREN VPN — App Host deploy helper (Laravel apps/api).
# Run on the App Host after code is present. Never touches Marzban, Docker
# containers, or other aaPanel sites.
#
# Usage (from repo root or apps/api):
#   export APP_HOST_ROOT=/www/wwwroot/muqtaren-api   # optional; defaults to repo root
#   ./deploy/app-host/deploy.sh
#
# Prerequisites: PHP 8.3+, Composer, MySQL/MariaDB (or sqlite for smoke),
# writable storage/ and bootstrap/cache/. Operator must create .env first.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "${SCRIPT_DIR}/../.." && pwd)"
APP_ROOT="${APP_HOST_ROOT:-$REPO_ROOT}/apps/api"

# If APP_HOST_ROOT already points at apps/api, avoid double-appending.
if [[ -f "${APP_HOST_ROOT:-}/artisan" ]]; then
  APP_ROOT="$APP_HOST_ROOT"
elif [[ -f "${REPO_ROOT}/apps/api/artisan" && -z "${APP_HOST_ROOT:-}" ]]; then
  APP_ROOT="${REPO_ROOT}/apps/api"
fi

cd "$APP_ROOT"
echo "==> App Host deploy in ${APP_ROOT}"

[[ -f artisan ]] || { echo "ERROR: artisan not found in ${APP_ROOT}" >&2; exit 1; }
[[ -f .env ]] || { echo "ERROR: missing .env — copy from .env.example and fill secrets" >&2; exit 1; }

if ! grep -qE '^APP_KEY=.+' .env || grep -qE '^APP_KEY=$' .env; then
  echo "==> Generating APP_KEY"
  php artisan key:generate --force
fi

echo "==> composer install --no-dev --optimize-autoloader"
composer install --no-dev --optimize-autoloader --no-interaction

echo "==> migrate --force"
php artisan migrate --force

echo "==> config/route/view cache"
php artisan config:cache
php artisan route:cache
php artisan view:cache

echo "==> storage permissions (best-effort)"
chmod -R ug+rwx storage bootstrap/cache 2>/dev/null || true

echo "OK: App Host deploy steps finished."
echo "Next: enable HTTPS site (see nginx-site.conf.example), then:"
echo "  export APP_BASE_URL=https://YOUR_APP_HOST"
echo "  ./scripts/app-host/smoke-https.sh"
