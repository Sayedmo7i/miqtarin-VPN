#!/usr/bin/env bash
# MUQTAREN VPN — App Host Wasender OTP smoke: login → request-otp → verify-otp
# Usage:
#   export APP_BASE_URL=https://vpn.api.muqtaren.com
#   export SMOKE_USERNAME=… SMOKE_PASSWORD=…
#   export SMOKE_PHONE=01XXXXXXXXX
#   ./scripts/app-host/smoke-wasender-otp.sh
#
# Requires a live WASENDER_API_KEY on the App Host and a WhatsApp-reachable Egyptian phone.
# Never prints the OTP or API key. Paste the code from WhatsApp when prompted.

set -euo pipefail

BASE_URL="${APP_BASE_URL:-}"
SMOKE_USERNAME="${SMOKE_USERNAME:-}"
SMOKE_PASSWORD="${SMOKE_PASSWORD:-}"
SMOKE_PHONE="${SMOKE_PHONE:-}"
TOKEN="${SMOKE_TOKEN:-}"

die() {
  echo "ERROR: $*" >&2
  exit 1
}

[[ -n "$BASE_URL" ]] || die "Set APP_BASE_URL (e.g. https://vpn.api.muqtaren.com)"
[[ -n "$SMOKE_PHONE" ]] || die "Set SMOKE_PHONE to an Egyptian mobile (01XXXXXXXXX)"
BASE_URL="${BASE_URL%/}"

if [[ -z "$TOKEN" ]]; then
  [[ -n "$SMOKE_USERNAME" ]] || die "Set SMOKE_USERNAME + SMOKE_PASSWORD, or SMOKE_TOKEN"
  [[ -n "$SMOKE_PASSWORD" ]] || die "Set SMOKE_PASSWORD, or SMOKE_TOKEN"

  echo "==> POST ${BASE_URL}/api/login"
  LOGIN_RESPONSE="$(curl -sS -f --max-time 30 \
    -X POST "${BASE_URL}/api/login" \
    -H 'Accept: application/json' \
    -H 'Content-Type: application/json' \
    -d "{\"username\":\"${SMOKE_USERNAME}\",\"password\":\"${SMOKE_PASSWORD}\"}")"
  TOKEN="$(echo "$LOGIN_RESPONSE" | sed -n 's/.*"token":"\([^"]*\)".*/\1/p')"
  [[ -n "$TOKEN" ]] || die "failed to parse Sanctum token from login"
  echo "login OK (token redacted)"
fi

echo "==> POST ${BASE_URL}/api/me/phone/request-otp"
REQUEST_HTTP="$(curl -sS -o /tmp/muqtaren-smoke-otp-request.json -w '%{http_code}' --max-time 60 \
  -X POST "${BASE_URL}/api/me/phone/request-otp" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d "{\"phone\":\"${SMOKE_PHONE}\"}" || true)"
echo "request-otp HTTP ${REQUEST_HTTP}"
cat /tmp/muqtaren-smoke-otp-request.json
echo
[[ "$REQUEST_HTTP" == "200" ]] || die "request-otp failed — check WASENDER_API_KEY, session Connected, and phone format"
grep -q '"status":"sent"' /tmp/muqtaren-smoke-otp-request.json || die "request-otp JSON missing status=sent"

if [[ -n "${SMOKE_OTP_CODE:-}" ]]; then
  CODE="$SMOKE_OTP_CODE"
else
  echo "Enter the 6-digit WhatsApp OTP for ${SMOKE_PHONE} (not logged):"
  read -r CODE
fi

[[ "$CODE" =~ ^[0-9]{6}$ ]] || die "OTP must be 6 digits"

echo "==> POST ${BASE_URL}/api/me/phone/verify-otp"
VERIFY_HTTP="$(curl -sS -o /tmp/muqtaren-smoke-otp-verify.json -w '%{http_code}' --max-time 30 \
  -X POST "${BASE_URL}/api/me/phone/verify-otp" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d "{\"phone\":\"${SMOKE_PHONE}\",\"code\":\"${CODE}\"}" || true)"
echo "verify-otp HTTP ${VERIFY_HTTP}"
# Redact nested fields that might echo phone only — never echo the code we sent
grep -v '"code"' /tmp/muqtaren-smoke-otp-verify.json || cat /tmp/muqtaren-smoke-otp-verify.json
echo
[[ "$VERIFY_HTTP" == "200" ]] || die "verify-otp failed"
grep -q '"status":"verified"' /tmp/muqtaren-smoke-otp-verify.json || die "verify-otp JSON missing status=verified"

echo "OK: Wasender OTP request+verify against ${BASE_URL}"
