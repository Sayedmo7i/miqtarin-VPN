#!/usr/bin/env bash
# MUQTAREN VPN — App Host HTTPS smoke: /api/health → register/login → /api/me → logout
# Usage:
#   export APP_BASE_URL=https://api.muqtaren.com
#   export SMOKE_USERNAME=smoke_ops_01          # optional
#   export SMOKE_PASSWORD='choose-a-strong-pass' # optional (auto-generated if unset)
#   ./scripts/app-host/smoke-https.sh
#
# Safety: creates a disposable smoke user on the target instance. Do not point at
# production without understanding that side effect. Never prints full tokens.

set -euo pipefail

BASE_URL="${APP_BASE_URL:-}"
SMOKE_USERNAME="${SMOKE_USERNAME:-smoke_ops_$$}"
SMOKE_PASSWORD="${SMOKE_PASSWORD:-}"
SKIP_AUTH="${SMOKE_SKIP_AUTH:-0}"

redact_token() {
  sed -E 's/("token":")[^"]+/\1***REDACTED***/g'
}

die() {
  echo "ERROR: $*" >&2
  exit 1
}

[[ -n "$BASE_URL" ]] || die "Set APP_BASE_URL (e.g. https://api.muqtaren.com)"
BASE_URL="${BASE_URL%/}"

if [[ "$BASE_URL" != https://* ]]; then
  echo "WARN: APP_BASE_URL is not https:// — production smoke expects TLS." >&2
fi

if [[ -z "$SMOKE_PASSWORD" ]]; then
  if command -v openssl >/dev/null 2>&1; then
    SMOKE_PASSWORD="Sm0ke-$(openssl rand -hex 8)"
  else
    SMOKE_PASSWORD="Sm0ke-$(date +%s)-$$"
  fi
fi

echo "==> GET ${BASE_URL}/api/health"
HEALTH="$(curl -sS -f --max-time 30 "${BASE_URL}/api/health")"
echo "$HEALTH"
echo "$HEALTH" | grep -q '"status":"ok"' || die "health JSON missing status=ok"
echo "$HEALTH" | grep -q '"service":"muqtaren-vpn"' || die "health JSON missing service=muqtaren-vpn"

echo "==> GET ${BASE_URL}/up"
curl -sS -f --max-time 30 -o /dev/null -w "HTTP %{http_code}\n" "${BASE_URL}/up"

if [[ "$SKIP_AUTH" == "1" ]]; then
  echo "OK: health only (SMOKE_SKIP_AUTH=1)"
  exit 0
fi

echo "==> POST ${BASE_URL}/api/register (${SMOKE_USERNAME})"
REGISTER_BODY="$(cat <<EOF
{
  "username": "${SMOKE_USERNAME}",
  "password": "${SMOKE_PASSWORD}",
  "password_confirmation": "${SMOKE_PASSWORD}"
}
EOF
)"
REGISTER_HTTP="$(curl -sS -o /tmp/muqtaren-smoke-register.json -w '%{http_code}' --max-time 30 \
  -X POST "${BASE_URL}/api/register" \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d "$REGISTER_BODY" || true)"
echo "register HTTP ${REGISTER_HTTP}"
# 201 created, or 422 if username already exists from a prior smoke run
if [[ "$REGISTER_HTTP" != "201" && "$REGISTER_HTTP" != "422" ]]; then
  cat /tmp/muqtaren-smoke-register.json >&2 || true
  die "register unexpected status ${REGISTER_HTTP}"
fi

echo "==> POST ${BASE_URL}/api/login"
LOGIN_BODY="$(cat <<EOF
{
  "username": "${SMOKE_USERNAME}",
  "password": "${SMOKE_PASSWORD}"
}
EOF
)"
LOGIN_RESPONSE="$(curl -sS -f --max-time 30 \
  -X POST "${BASE_URL}/api/login" \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d "$LOGIN_BODY")"
echo "$LOGIN_RESPONSE" | redact_token
TOKEN="$(echo "$LOGIN_RESPONSE" | sed -n 's/.*"token":"\([^"]*\)".*/\1/p')"
[[ -n "$TOKEN" ]] || die "failed to parse Sanctum token from login"

echo "==> GET ${BASE_URL}/api/me (Bearer)"
ME_RESPONSE="$(curl -sS -f --max-time 30 \
  "${BASE_URL}/api/me" \
  -H 'Accept: application/json' \
  -H "Authorization: Bearer ${TOKEN}")"
echo "$ME_RESPONSE"
echo "$ME_RESPONSE" | grep -q "\"username\":\"${SMOKE_USERNAME}\"" || die "/api/me username mismatch"

echo "==> POST ${BASE_URL}/api/logout"
curl -sS -f --max-time 30 \
  -X POST "${BASE_URL}/api/logout" \
  -H 'Accept: application/json' \
  -H "Authorization: Bearer ${TOKEN}" >/dev/null
echo "logout OK"

echo "==> GET ${BASE_URL}/api/me after logout (expect 401)"
ME_AFTER_HTTP="$(curl -sS -o /dev/null -w '%{http_code}' --max-time 30 \
  "${BASE_URL}/api/me" \
  -H 'Accept: application/json' \
  -H "Authorization: Bearer ${TOKEN}" || true)"
[[ "$ME_AFTER_HTTP" == "401" ]] || die "expected 401 after logout, got ${ME_AFTER_HTTP}"

echo "OK: HTTPS health + Sanctum login/me/logout against ${BASE_URL}"
echo "Smoke user: ${SMOKE_USERNAME} (delete from Admin/DB when finished)"
