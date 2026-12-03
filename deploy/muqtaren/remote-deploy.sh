#!/usr/bin/env bash
# MUQTAREN VPN — server-side deploy (App Host only).
# Allowlisted paths only. Never touches other aaPanel client sites,
# Marzban data, or unrelated nginx/php services beyond a graceful nginx reload
# of already-managed MUQTAREN vhosts.
#
# Usage (on App Host):
#   REF=main TARGET=all ./deploy/muqtaren/remote-deploy.sh
#   REF=<sha> TARGET=api|web|all ./deploy/muqtaren/remote-deploy.sh
#
# Env:
#   REF              git ref to deploy (default: main)
#   TARGET           api | web | all (default: all)
#   REPO_URL         git remote (default: https://github.com/Sayedmo7i/miqtarin-VPN.git)
#   API_ROOT         default /www/wwwroot/vpn.api.muqtaren.com
#   WEB_ROOT         default /www/wwwroot/vpn.muqtaren.com
#   WEB_PORT         default 3055
#   COMPOSER_BIN     default /usr/local/bin/composer (fallback: composer)
#   NODE_BIN_DIR     default /www/server/nodejs/v26.3.0/bin
#   SKIP_SMOKE=1     skip post-deploy curls

set -euo pipefail

REF="${REF:-main}"
TARGET="${TARGET:-all}"
REPO_URL="${REPO_URL:-https://github.com/Sayedmo7i/miqtarin-VPN.git}"
API_ROOT="${API_ROOT:-/www/wwwroot/vpn.api.muqtaren.com}"
WEB_ROOT="${WEB_ROOT:-/www/wwwroot/vpn.muqtaren.com}"
WEB_PORT="${WEB_PORT:-3055}"
COMPOSER_BIN="${COMPOSER_BIN:-/usr/local/bin/composer}"
NODE_BIN_DIR="${NODE_BIN_DIR:-/www/server/nodejs/v26.3.0/bin}"
SKIP_SMOKE="${SKIP_SMOKE:-0}"
WWW_USER="${WWW_USER:-www}"
WWW_GROUP="${WWW_GROUP:-www}"

ALLOWED_ROOTS=(
  "$API_ROOT"
  "$WEB_ROOT"
)

die() { echo "ERROR: $*" >&2; exit 1; }

assert_allowlisted_path() {
  local path="$1"
  local ok=0
  local root
  for root in "${ALLOWED_ROOTS[@]}"; do
    case "$path" in
      "$root"|"$root"/*) ok=1 ;;
    esac
  done
  [[ "$ok" -eq 1 ]] || die "refusing to touch non-allowlisted path: $path"
}

[[ "$TARGET" =~ ^(api|web|all)$ ]] || die "TARGET must be api|web|all"

command -v git >/dev/null || die "git missing"
command -v rsync >/dev/null || die "rsync missing"
command -v php >/dev/null || die "php missing"
[[ -x "$COMPOSER_BIN" ]] || COMPOSER_BIN="$(command -v composer)"
[[ -n "$COMPOSER_BIN" ]] || die "composer missing"

STAGING="/tmp/muqtaren-deploy-${REF//\//_}-$$"
cleanup() { rm -rf "$STAGING"; }
trap cleanup EXIT

echo "==> cloning ${REPO_URL} @ ${REF}"
if git ls-remote --exit-code --heads "$REPO_URL" "refs/heads/${REF}" >/dev/null 2>&1; then
  git clone --depth 1 --branch "$REF" "$REPO_URL" "$STAGING"
else
  # Commit SHA / tag: shallow fetch of that object
  git clone --filter=blob:none --no-checkout "$REPO_URL" "$STAGING"
  git -C "$STAGING" fetch --depth 1 origin "$REF"
  git -C "$STAGING" checkout --detach FETCH_HEAD
fi
DEPLOY_SHA="$(git -C "$STAGING" rev-parse --short HEAD)"
echo "==> resolved SHA ${DEPLOY_SHA}"

deploy_api() {
  echo "==> deploying API → ${API_ROOT}"
  assert_allowlisted_path "$API_ROOT"
  [[ -d "$API_ROOT" ]] || die "API_ROOT missing: $API_ROOT (create aaPanel site first)"
  [[ -f "$API_ROOT/apps/api/.env" ]] || die "missing $API_ROOT/apps/api/.env — refuse to invent production secrets"

  mkdir -p /root/muqtaren-deploy-backups
  cp -a "$API_ROOT/apps/api/.env" "/root/muqtaren-deploy-backups/api.env.$(date +%Y%m%d%H%M%S)"

  rsync -a --delete \
    --exclude '.git/' \
    --exclude 'apps/api/.env' \
    --exclude 'apps/api/database/*.sqlite' \
    --exclude 'apps/api/database/*.sqlite-*' \
    --exclude 'apps/api/storage/logs/' \
    --exclude 'apps/api/storage/framework/cache/' \
    --exclude 'apps/api/storage/framework/sessions/' \
    --exclude 'apps/api/storage/framework/views/' \
    --exclude 'apps/api/vendor/' \
    --exclude 'apps/web/node_modules/' \
    --exclude 'apps/web/.next/' \
    --exclude 'apps/mobile/' \
    --exclude '.agents/' \
    --exclude '.scratch/' \
    --exclude 'node_modules/' \
    "$STAGING/" "$API_ROOT/"

  mkdir -p "$API_ROOT/apps/api/resources/views"
  chown -R "$WWW_USER:$WWW_GROUP" "$API_ROOT"

  local api="$API_ROOT/apps/api"
  assert_allowlisted_path "$api"
  sudo -u "$WWW_USER" -H bash -lc "cd '$api' && '$COMPOSER_BIN' install --no-dev --optimize-autoloader --no-interaction"
  sudo -u "$WWW_USER" -H bash -lc "cd '$api' && php artisan migrate --force"
  sudo -u "$WWW_USER" -H bash -lc "cd '$api' && php artisan config:cache && php artisan route:cache"
  sudo -u "$WWW_USER" -H bash -lc "cd '$api' && php artisan view:cache || true"
  chown -R "$WWW_USER:$WWW_GROUP" "$api/storage" "$api/bootstrap/cache" "$api/vendor"
  echo "OK: API @ ${DEPLOY_SHA}"
}

deploy_web() {
  echo "==> deploying WEB → ${WEB_ROOT}"
  assert_allowlisted_path "$WEB_ROOT"
  [[ -d "$WEB_ROOT" ]] || die "WEB_ROOT missing: $WEB_ROOT"
  [[ -f "$WEB_ROOT/.env.production" ]] || die "missing $WEB_ROOT/.env.production — refuse to invent SESSION_SECRET"

  mkdir -p /root/muqtaren-deploy-backups
  cp -a "$WEB_ROOT/.env.production" "/root/muqtaren-deploy-backups/web.env.$(date +%Y%m%d%H%M%S)"

  rsync -a --delete \
    --exclude 'node_modules/' \
    --exclude '.next/' \
    --exclude '.npm-cache/' \
    --exclude '.env' \
    --exclude '.env.local' \
    --exclude '.env.production' \
    "$STAGING/apps/web/" "$WEB_ROOT/"

  # Keep production env as source of truth for runtime.
  cp -a "$WEB_ROOT/.env.production" "$WEB_ROOT/.env.local"
  mkdir -p "$WEB_ROOT/.npm-cache"
  chown -R "$WWW_USER:$WWW_GROUP" "$WEB_ROOT"

  [[ -x "${NODE_BIN_DIR}/npm" ]] || die "npm missing under ${NODE_BIN_DIR}"
  # www's login env can omit /bin; esbuild postinstall then fails with `spawn sh ENOENT`.
  sudo -u "$WWW_USER" -H bash -lc "export PATH='/usr/bin:/bin:${NODE_BIN_DIR}:\$PATH'; export npm_config_script_shell=/bin/bash; cd '$WEB_ROOT' && rm -rf node_modules && npm ci --cache '$WEB_ROOT/.npm-cache' && npm run build"

  if [[ -f /etc/systemd/system/muqtaren-web.service ]]; then
    systemctl restart muqtaren-web.service
  else
    die "muqtaren-web.service missing — create it once before CI deploys"
  fi
  echo "OK: WEB @ ${DEPLOY_SHA}"
}

smoke() {
  [[ "$SKIP_SMOKE" == "1" ]] && return 0
  echo "==> smoke checks (MUQTAREN hosts only)"
  curl -fsS "https://vpn.api.muqtaren.com/api/health" | head -c 200; echo
  curl -fsS "https://vpn.api.muqtaren.com/" | head -c 200; echo
  curl -fsS -o /dev/null -w "web_local_%{http_code}\n" "http://127.0.0.1:${WEB_PORT}/api/health"
  curl -fsS -o /dev/null -w "vpn_host_%{http_code}\n" --resolve vpn.muqtaren.com:443:127.0.0.1 "https://vpn.muqtaren.com/api/health" \
    || curl -fsS -o /dev/null -w "vpn_host_header_%{http_code}\n" -k -H 'Host: vpn.muqtaren.com' "https://127.0.0.1/api/health"
  curl -fsS -o /dev/null -w "admin_host_%{http_code}\n" -k -H 'Host: admin.vpn.muqtaren.com' "https://127.0.0.1/login"
  # Isolation canaries — must remain healthy; we do not manage these apps.
  curl -fsS -o /dev/null -w "canary_seha_%{http_code}\n" "http://127.0.0.1:3000/" || true
  curl -fsS -o /dev/null -w "canary_old_muqtaren_%{http_code}\n" "http://127.0.0.1:9000/" || true
}

case "$TARGET" in
  api) deploy_api ;;
  web) deploy_web ;;
  all) deploy_api; deploy_web ;;
esac

smoke
echo "DONE: TARGET=${TARGET} REF=${REF} SHA=${DEPLOY_SHA}"
