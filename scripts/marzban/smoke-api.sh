#!/usr/bin/env bash
# MUQTAREN VPN — Marzban API smoke: token → create user → read user
# Usage:
#   export MARZBAN_BASE_URL=http://127.0.0.1:8000
#   export MARZBAN_ADMIN_USER=marzban_admin
#   export MARZBAN_ADMIN_PASS='...'
#   export MARZBAN_TEST_USER=muqtaren_smoke_01   # optional
#   ./scripts/marzban/smoke-api.sh

set -euo pipefail

BASE_URL="${MARZBAN_BASE_URL:-http://127.0.0.1:8000}"
ADMIN_USER="${MARZBAN_ADMIN_USER:-}"
ADMIN_PASS="${MARZBAN_ADMIN_PASS:-}"
TEST_USER="${MARZBAN_TEST_USER:-muqtaren_smoke_$$}"

redact() {
  sed -E 's/("access_token":")[^"]+/\1***REDACTED***/g'
}

if [[ -z "$ADMIN_USER" || -z "$ADMIN_PASS" ]]; then
  echo "Set MARZBAN_ADMIN_USER and MARZBAN_ADMIN_PASS" >&2
  exit 1
fi

echo "==> POST ${BASE_URL}/api/admin/token"
TOKEN_RESPONSE="$(curl -sS -f -X POST "${BASE_URL}/api/admin/token" \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/x-www-form-urlencoded' \
  --data-urlencode "username=${ADMIN_USER}" \
  --data-urlencode "password=${ADMIN_PASS}" \
  --data-urlencode 'grant_type=password' \
  --data-urlencode 'scope=' \
  --data-urlencode 'client_id=' \
  --data-urlencode 'client_secret=')"

echo "$TOKEN_RESPONSE" | redact
ACCESS_TOKEN="$(echo "$TOKEN_RESPONSE" | sed -n 's/.*"access_token":"\([^"]*\)".*/\1/p')"
if [[ -z "$ACCESS_TOKEN" ]]; then
  echo "Failed to parse access_token" >&2
  exit 1
fi

echo "==> POST ${BASE_URL}/api/user (create ${TEST_USER})"
CREATE_BODY="$(cat <<EOF
{
  "username": "${TEST_USER}",
  "status": "active",
  "proxies": { "vless": {} },
  "inbounds": {},
  "data_limit": 0,
  "expire": 0
}
EOF
)"

CREATE_RESPONSE="$(curl -sS -f -X POST "${BASE_URL}/api/user" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d "$CREATE_BODY")"

echo "$CREATE_RESPONSE" | redact

echo "==> GET ${BASE_URL}/api/user/${TEST_USER}"
GET_RESPONSE="$(curl -sS -f -X GET "${BASE_URL}/api/user/${TEST_USER}" \
  -H "Authorization: Bearer ${ACCESS_TOKEN}" \
  -H 'Accept: application/json')"

echo "$GET_RESPONSE" | redact

echo "OK: token + create + read succeeded for user ${TEST_USER}"