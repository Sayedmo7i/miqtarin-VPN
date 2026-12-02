#!/usr/bin/env bash
# MUQTAREN VPN — App Host customer E2E (API slice):
#   health → register/login → packages → (optional fund+purchase) → export-profile
#
# Usage:
#   export APP_BASE_URL=https://vpn.api.muqtaren.com
#   export SMOKE_ADMIN_TOKEN='...'   # optional Sanctum admin token to approve recharge
#   ./scripts/app-host/smoke-e2e-customer.sh
#
# Env:
#   APP_BASE_URL          required (no trailing slash), e.g. https://vpn.api.muqtaren.com
#   SMOKE_USERNAME        optional disposable or pre-funded username
#   SMOKE_PASSWORD        optional (auto-generated if unset)
#   SMOKE_ADMIN_TOKEN     optional Bearer token for admin recharge approve
#   SMOKE_RECHARGE_AMOUNT optional EGP integer (default 500)
#   SMOKE_SKIP_PURCHASE   set to 1 to stop after packages + expect export-profile 404
#   SMOKE_SKIP_REGISTER   set to 1 to login only (pre-existing user)
#
# Does NOT exercise Android VPN permission / sing-box — see docs/ops/android-e2e-checklist.md.
# Safety: may create a disposable user + pending/approved recharge. Redacts tokens in stdout.

set -euo pipefail

BASE_URL="${APP_BASE_URL:-}"
SMOKE_USERNAME="${SMOKE_USERNAME:-smoke_e2e_$$}"
SMOKE_PASSWORD="${SMOKE_PASSWORD:-}"
SMOKE_ADMIN_TOKEN="${SMOKE_ADMIN_TOKEN:-}"
SMOKE_RECHARGE_AMOUNT="${SMOKE_RECHARGE_AMOUNT:-500}"
SMOKE_SKIP_PURCHASE="${SMOKE_SKIP_PURCHASE:-0}"
SMOKE_SKIP_REGISTER="${SMOKE_SKIP_REGISTER:-0}"

TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT

redact_token() {
  sed -E 's/("token":")[^"]+/\1***REDACTED***/g'
}

die() {
  echo "ERROR: $*" >&2
  exit 1
}

json_field() {
  # json_field <file> <key> — naive extract for flat string/number fields
  local file="$1"
  local key="$2"
  sed -n "s/.*\"${key}\"[[:space:]]*:[[:space:]]*\"\\([^\"]*\\)\".*/\\1/p" "$file" | head -1
}

json_number_field() {
  local file="$1"
  local key="$2"
  sed -n "s/.*\"${key}\"[[:space:]]*:[[:space:]]*\\([0-9][0-9]*\\).*/\\1/p" "$file" | head -1
}

[[ -n "$BASE_URL" ]] || die "Set APP_BASE_URL (e.g. https://vpn.api.muqtaren.com)"
BASE_URL="${BASE_URL%/}"

if [[ "$BASE_URL" != https://* ]]; then
  echo "WARN: APP_BASE_URL is not https:// — production E2E expects TLS." >&2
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

if [[ "$SMOKE_SKIP_REGISTER" != "1" ]]; then
  echo "==> POST ${BASE_URL}/api/register (${SMOKE_USERNAME})"
  REGISTER_BODY="$(cat <<EOF
{
  "username": "${SMOKE_USERNAME}",
  "password": "${SMOKE_PASSWORD}",
  "password_confirmation": "${SMOKE_PASSWORD}"
}
EOF
)"
  REGISTER_HTTP="$(curl -sS -o "${TMP_DIR}/register.json" -w '%{http_code}' --max-time 30 \
    -X POST "${BASE_URL}/api/register" \
    -H 'Accept: application/json' \
    -H 'Content-Type: application/json' \
    -d "$REGISTER_BODY" || true)"
  echo "register HTTP ${REGISTER_HTTP}"
  if [[ "$REGISTER_HTTP" != "201" && "$REGISTER_HTTP" != "422" ]]; then
    cat "${TMP_DIR}/register.json" >&2 || true
    die "register unexpected status ${REGISTER_HTTP}"
  fi
fi

echo "==> POST ${BASE_URL}/api/login"
LOGIN_BODY="$(cat <<EOF
{
  "username": "${SMOKE_USERNAME}",
  "password": "${SMOKE_PASSWORD}"
}
EOF
)"
curl -sS -f --max-time 30 \
  -X POST "${BASE_URL}/api/login" \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d "$LOGIN_BODY" > "${TMP_DIR}/login.json"
cat "${TMP_DIR}/login.json" | redact_token
TOKEN="$(json_field "${TMP_DIR}/login.json" token)"
[[ -n "$TOKEN" ]] || die "failed to parse Sanctum token from login"

auth_hdr() {
  echo "Authorization: Bearer ${TOKEN}"
}

echo "==> GET ${BASE_URL}/api/packages"
curl -sS -f --max-time 30 \
  "${BASE_URL}/api/packages" \
  -H 'Accept: application/json' \
  -H "$(auth_hdr)" > "${TMP_DIR}/packages.json"
PACKAGE_ID="$(json_number_field "${TMP_DIR}/packages.json" id)"
PACKAGE_PRICE="$(json_number_field "${TMP_DIR}/packages.json" price_egp)"
if [[ -z "$PACKAGE_ID" ]]; then
  echo "WARN: no packages in catalog — cannot purchase. Seed Admin packages first." >&2
  PACKAGE_ID=""
else
  echo "first package id=${PACKAGE_ID} price_egp=${PACKAGE_PRICE:-?}"
fi

if [[ "$SMOKE_SKIP_PURCHASE" == "1" ]]; then
  echo "==> GET ${BASE_URL}/api/export-profile (expect 404 — no entitlement)"
  EXPORT_HTTP="$(curl -sS -o "${TMP_DIR}/export.json" -w '%{http_code}' --max-time 30 \
    "${BASE_URL}/api/export-profile" \
    -H 'Accept: application/json' \
    -H "$(auth_hdr)" || true)"
  echo "export-profile HTTP ${EXPORT_HTTP}"
  [[ "$EXPORT_HTTP" == "404" ]] || die "expected 404 without entitlement, got ${EXPORT_HTTP}"
  echo "OK: E2E API slice (skip purchase) against ${BASE_URL}"
  echo "Smoke user: ${SMOKE_USERNAME}"
  exit 0
fi

if [[ -z "$PACKAGE_ID" ]]; then
  die "catalog empty — seed a Package before full E2E purchase"
fi

NEED_AMOUNT="${SMOKE_RECHARGE_AMOUNT}"
if [[ -n "${PACKAGE_PRICE}" && "${PACKAGE_PRICE}" -gt "${NEED_AMOUNT}" ]]; then
  NEED_AMOUNT="${PACKAGE_PRICE}"
fi

echo "==> GET ${BASE_URL}/api/wallet"
curl -sS -f --max-time 30 \
  "${BASE_URL}/api/wallet" \
  -H 'Accept: application/json' \
  -H "$(auth_hdr)" > "${TMP_DIR}/wallet.json"
BALANCE="$(json_number_field "${TMP_DIR}/wallet.json" balance_egp)"
BALANCE="${BALANCE:-0}"
echo "wallet balance_egp=${BALANCE}"

if [[ "$BALANCE" -lt "${PACKAGE_PRICE:-0}" ]]; then
  echo "==> POST ${BASE_URL}/api/recharges (amount=${NEED_AMOUNT})"
  RECHARGE_BODY="$(cat <<EOF
{
  "amount": ${NEED_AMOUNT},
  "gateway_code": "vodafone_cash:1",
  "sender_detail": "01000000000"
}
EOF
)"
  curl -sS -f --max-time 30 \
    -X POST "${BASE_URL}/api/recharges" \
    -H 'Accept: application/json' \
    -H 'Content-Type: application/json' \
    -H "$(auth_hdr)" \
    -d "$RECHARGE_BODY" > "${TMP_DIR}/recharge.json"
  # Response shape: { "recharge": { "id": N, ... }, "auto_approved": bool }
  RECHARGE_ID="$(sed -n 's/.*"recharge"[[:space:]]*:[[:space:]]*{[^}]*"id"[[:space:]]*:[[:space:]]*\([0-9][0-9]*\).*/\1/p' "${TMP_DIR}/recharge.json" | head -1)"
  if [[ -z "$RECHARGE_ID" ]]; then
    RECHARGE_ID="$(json_number_field "${TMP_DIR}/recharge.json" id)"
  fi
  [[ -n "$RECHARGE_ID" ]] || die "could not parse recharge id from response: $(cat "${TMP_DIR}/recharge.json")"
  echo "recharge id=${RECHARGE_ID}"

  if [[ -z "$SMOKE_ADMIN_TOKEN" ]]; then
    cat >&2 <<EOF
ERROR: wallet balance ${BALANCE} < package price ${PACKAGE_PRICE:-?}.
Created pending recharge id=${RECHARGE_ID}. Approve it (Admin UI or API), then re-run with
  SMOKE_SKIP_REGISTER=1 SMOKE_USERNAME=${SMOKE_USERNAME} SMOKE_PASSWORD=*** 
or set SMOKE_ADMIN_TOKEN to auto-approve.
EOF
    exit 2
  fi

  echo "==> POST ${BASE_URL}/api/admin/recharges/${RECHARGE_ID}/approve"
  APPROVE_HTTP="$(curl -sS -o "${TMP_DIR}/approve.json" -w '%{http_code}' --max-time 30 \
    -X POST "${BASE_URL}/api/admin/recharges/${RECHARGE_ID}/approve" \
    -H 'Accept: application/json' \
    -H "Authorization: Bearer ${SMOKE_ADMIN_TOKEN}" || true)"
  echo "approve HTTP ${APPROVE_HTTP}"
  if [[ "$APPROVE_HTTP" != "200" && "$APPROVE_HTTP" != "201" ]]; then
    cat "${TMP_DIR}/approve.json" >&2 || true
    die "admin approve failed (${APPROVE_HTTP})"
  fi
fi

echo "==> POST ${BASE_URL}/api/store/purchase (package_id=${PACKAGE_ID})"
PURCHASE_BODY="$(cat <<EOF
{"package_id": ${PACKAGE_ID}}
EOF
)"
PURCHASE_HTTP="$(curl -sS -o "${TMP_DIR}/purchase.json" -w '%{http_code}' --max-time 60 \
  -X POST "${BASE_URL}/api/store/purchase" \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -H "$(auth_hdr)" \
  -d "$PURCHASE_BODY" || true)"
echo "purchase HTTP ${PURCHASE_HTTP}"
if [[ "$PURCHASE_HTTP" != "201" ]]; then
  cat "${TMP_DIR}/purchase.json" >&2 || true
  echo "NOTE: If Marzban is down, panel sync fails the purchase — see docs/ops/android-e2e-checklist.md failure modes." >&2
  die "purchase unexpected status ${PURCHASE_HTTP}"
fi
echo "purchase OK"

echo "==> GET ${BASE_URL}/api/entitlements"
curl -sS -f --max-time 30 \
  "${BASE_URL}/api/entitlements" \
  -H 'Accept: application/json' \
  -H "$(auth_hdr)" > "${TMP_DIR}/entitlements.json"
grep -q '"status":"active"' "${TMP_DIR}/entitlements.json" \
  || die "no active entitlement after purchase"

echo "==> GET ${BASE_URL}/api/export-profile"
curl -sS -f --max-time 30 \
  "${BASE_URL}/api/export-profile" \
  -H 'Accept: application/json' \
  -H "$(auth_hdr)" > "${TMP_DIR}/export.json"
EXPORT_PROFILE="$(json_field "${TMP_DIR}/export.json" export_profile)"
[[ -n "$EXPORT_PROFILE" ]] || die "export_profile missing"
[[ "$EXPORT_PROFILE" == vless://* ]] || die "export_profile is not a vless:// URI"
# Do not print full URI (contains client uuid); show scheme + host only
EXPORT_HOST="$(echo "$EXPORT_PROFILE" | sed -n 's|^vless://[^@]*@\([^:?]*\).*|\1|p')"
echo "export_profile OK (vless host=${EXPORT_HOST:-?})"

echo "OK: E2E API register→purchase→export-profile against ${BASE_URL}"
echo "Smoke user: ${SMOKE_USERNAME} (delete from Admin/DB when finished)"
echo "Device-only next: flutter run -d <android> and tap Connect (docs/ops/android-e2e-checklist.md)"
