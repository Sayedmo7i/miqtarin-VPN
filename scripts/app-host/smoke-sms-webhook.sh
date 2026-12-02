#!/usr/bin/env bash
# MUQTAREN VPN — App Host SMS Bridge webhook smoke with a captured EGP fixture
# Usage:
#   export APP_BASE_URL=https://vpn.api.muqtaren.com
#   export SMS_WEBHOOK_SECRET='…'   # payment_gateways.webhook_secret — never commit
#   export SMS_GATEWAY=vodafone_cash  # or instapay
#   ./scripts/app-host/smoke-sms-webhook.sh
#
# Optional:
#   SMS_FIXTURE=vodafone-en|vodafone-ar|banque-misr
#   SMS_USE_HEADER=1   # send secret via X-Webhook-Secret instead of query

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
BASE_URL="${APP_BASE_URL:-}"
SECRET="${SMS_WEBHOOK_SECRET:-}"
GATEWAY="${SMS_GATEWAY:-vodafone_cash}"
FIXTURE_KEY="${SMS_FIXTURE:-vodafone-en}"
USE_HEADER="${SMS_USE_HEADER:-0}"

die() {
  echo "ERROR: $*" >&2
  exit 1
}

[[ -n "$BASE_URL" ]] || die "Set APP_BASE_URL (e.g. https://vpn.api.muqtaren.com)"
[[ -n "$SECRET" ]] || die "Set SMS_WEBHOOK_SECRET (from Admin/DB; never commit)"
BASE_URL="${BASE_URL%/}"

case "$FIXTURE_KEY" in
  vodafone-en) FIXTURE_FILE="$ROOT/scripts/app-host/fixtures/sms-vodafone-en.txt" ;;
  vodafone-ar) FIXTURE_FILE="$ROOT/scripts/app-host/fixtures/sms-vodafone-ar.txt" ;;
  banque-misr)
    FIXTURE_FILE="$ROOT/scripts/app-host/fixtures/sms-banque-misr.txt"
    GATEWAY="${SMS_GATEWAY:-instapay}"
    ;;
  *) die "Unknown SMS_FIXTURE=${FIXTURE_KEY} (use vodafone-en|vodafone-ar|banque-misr)" ;;
esac

[[ -f "$FIXTURE_FILE" ]] || die "Missing fixture file: ${FIXTURE_FILE}"
command -v php >/dev/null 2>&1 || die "php is required to JSON-encode the SMS fixture"

BODY="$(php -r 'echo json_encode(["from" => "SMS-Smoke", "content" => trim(file_get_contents($argv[1]))], JSON_UNESCAPED_UNICODE), PHP_EOL;' "$FIXTURE_FILE")"

URL="${BASE_URL}/webhooks/sms-payment?gateway=${GATEWAY}"
HDRS=(-H 'Accept: application/json' -H 'Content-Type: application/json')

if [[ "$USE_HEADER" == "1" ]]; then
  HDRS+=(-H "X-Webhook-Secret: ${SECRET}")
  echo "==> POST ${URL} (secret via X-Webhook-Secret)"
else
  # secret in query for forwarder compatibility — do not echo full URL with secret
  URL_WITH_SECRET="${URL}&secret=${SECRET}"
  echo "==> POST ${BASE_URL}/webhooks/sms-payment?gateway=${GATEWAY}&secret=*** (fixture=${FIXTURE_KEY})"
  URL="$URL_WITH_SECRET"
fi

HTTP="$(curl -sS -o /tmp/muqtaren-smoke-sms.json -w '%{http_code}' --max-time 30 \
  -X POST "$URL" \
  "${HDRS[@]}" \
  -d "$BODY" || true)"

echo "HTTP ${HTTP}"
cat /tmp/muqtaren-smoke-sms.json
echo

case "$HTTP" in
  200)
    if grep -Eq '"status":"(approved|awaiting_match|idempotent)"' /tmp/muqtaren-smoke-sms.json; then
      echo "OK: SMS webhook accepted fixture ${FIXTURE_KEY} on ${BASE_URL}"
      exit 0
    fi
    die "HTTP 200 but unexpected JSON status — see body above"
    ;;
  401|403)
    die "auth failed — check SMS_WEBHOOK_SECRET and active gateway code=${GATEWAY}"
    ;;
  *)
    die "unexpected HTTP ${HTTP}"
    ;;
esac
