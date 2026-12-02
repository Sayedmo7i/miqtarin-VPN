#!/usr/bin/env bash
# MUQTAREN VPN — ensure durable VLESS TCP REALITY inbound (port 8443, SNI ea.com)
#
# Safe scope: only touches files under MARZBAN_DIR (default /opt/muqtaren-marzban)
# and the Marzban API on MARZBAN_BASE_URL. Does not modify aaPanel vhosts or
# other Docker projects.
#
# Secrets: Reality private key stays in secrets/reality.env (mode 600). This
# script never prints private keys or admin passwords.
#
# Usage (on VPN Host / trial host):
#   cd /opt/muqtaren-marzban
#   export MARZBAN_ADMIN_USER=... MARZBAN_ADMIN_PASS=...   # or rely on .env SUDO_*
#   ./ensure-vless-reality-inbound.sh
#
# Env overrides:
#   MARZBAN_DIR, MARZBAN_BASE_URL, MARZBAN_ADMIN_USER, MARZBAN_ADMIN_PASS
#   REALITY_SNI (default ea.com), REALITY_PORT (default 8443)
#   REALITY_DEST (default ${REALITY_SNI}:443)
#   INBOUND_TAG (default "VLESS TCP REALITY")
#   SKIP_API=1  — only seed data/xray_config.json; skip live API merge/verify

set -euo pipefail

MARZBAN_DIR="${MARZBAN_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)}"
BASE_URL="${MARZBAN_BASE_URL:-http://127.0.0.1:18000}"
ADMIN_USER="${MARZBAN_ADMIN_USER:-}"
ADMIN_PASS="${MARZBAN_ADMIN_PASS:-}"
REALITY_SNI="${REALITY_SNI:-ea.com}"
REALITY_PORT="${REALITY_PORT:-8443}"
REALITY_DEST="${REALITY_DEST:-${REALITY_SNI}:443}"
INBOUND_TAG="${INBOUND_TAG:-VLESS TCP REALITY}"
SKIP_API="${SKIP_API:-0}"
CONTAINER_NAME="${CONTAINER_NAME:-muqtaren-marzban}"

DATA_DIR="${MARZBAN_DIR}/data"
SECRETS_DIR="${MARZBAN_DIR}/secrets"
SECRETS_FILE="${SECRETS_DIR}/reality.env"
XRAY_CONFIG="${DATA_DIR}/xray_config.json"
EXAMPLE_CONFIG="${MARZBAN_DIR}/xray_config.vless-reality.example.json"

log() { printf '%s\n' "$*"; }
die() { printf 'ERROR: %s\n' "$*" >&2; exit 1; }

need_cmd() {
  command -v "$1" >/dev/null 2>&1 || die "missing required command: $1"
}

need_cmd curl
need_cmd python3
need_cmd openssl

mkdir -p "${DATA_DIR}" "${SECRETS_DIR}"
chmod 700 "${SECRETS_DIR}"

load_admin_from_env_file() {
  local env_file="${MARZBAN_DIR}/.env"
  if [[ -n "${ADMIN_USER}" && -n "${ADMIN_PASS}" ]]; then
    return 0
  fi
  if [[ ! -f "${env_file}" ]]; then
    return 0
  fi
  if [[ -z "${ADMIN_USER}" ]]; then
    ADMIN_USER="$(grep -E '^SUDO_USERNAME=' "${env_file}" | head -1 | cut -d= -f2- | tr -d '"' | tr -d "'" || true)"
  fi
  if [[ -z "${ADMIN_PASS}" ]]; then
    ADMIN_PASS="$(grep -E '^SUDO_PASSWORD=' "${env_file}" | head -1 | cut -d= -f2- | tr -d '"' | tr -d "'" || true)"
  fi
}

generate_reality_keys() {
  local out="" priv="" pub=""
  if command -v docker >/dev/null 2>&1; then
    if docker ps --filter "name=^/${CONTAINER_NAME}$" --format '{{.Names}}' 2>/dev/null | grep -qx "${CONTAINER_NAME}"; then
      out="$(docker exec "${CONTAINER_NAME}" xray x25519 2>/dev/null || true)"
    fi
    if [[ -z "${out}" ]]; then
      out="$(docker run --rm --entrypoint xray gozargah/marzban:latest x25519 2>/dev/null || true)"
    fi
  fi
  if [[ -z "${out}" ]]; then
    die "could not run 'xray x25519' (start ${CONTAINER_NAME} or pull gozargah/marzban:latest)"
  fi
  priv="$(printf '%s\n' "${out}" | sed -nE 's/.*(Private key|PrivateKey)[: ]+//Ip' | head -1 | tr -d '[:space:]')"
  pub="$(printf '%s\n' "${out}" | sed -nE 's/.*(Public key|Password|PublicKey)[: ]+//Ip' | head -1 | tr -d '[:space:]')"
  if [[ -z "${priv}" ]]; then
    die "failed to parse Reality private key from xray x25519 output"
  fi
  printf '%s\n%s\n' "${priv}" "${pub}"
}

ensure_secrets() {
  if [[ -f "${SECRETS_FILE}" ]]; then
    # shellcheck disable=SC1090
    set -a
    # shellcheck disable=SC1091
    source "${SECRETS_FILE}"
    set +a
    if [[ -n "${REALITY_PRIVATE_KEY:-}" && -n "${REALITY_SHORT_ID:-}" ]]; then
      log "==> Using existing Reality secrets at secrets/reality.env (not printed)"
      return 0
    fi
  fi

  log "==> Generating Reality keypair + shortId into secrets/reality.env"
  local keys priv pub sid
  keys="$(generate_reality_keys)"
  priv="$(printf '%s\n' "${keys}" | sed -n '1p')"
  pub="$(printf '%s\n' "${keys}" | sed -n '2p')"
  sid="$(openssl rand -hex 8)"

  umask 077
  cat > "${SECRETS_FILE}" <<EOF
# MUQTAREN VPN — Reality keys for VLESS TCP REALITY trial inbound
# Mode 600. Do not commit. Do not paste into chat/PRs/issues.
REALITY_PRIVATE_KEY=${priv}
REALITY_PUBLIC_KEY=${pub}
REALITY_SHORT_ID=${sid}
REALITY_SNI=${REALITY_SNI}
REALITY_PORT=${REALITY_PORT}
REALITY_DEST=${REALITY_DEST}
EOF
  chmod 600 "${SECRETS_FILE}"

  # shellcheck disable=SC1090
  set -a
  # shellcheck disable=SC1091
  source "${SECRETS_FILE}"
  set +a

  if [[ -n "${REALITY_PUBLIC_KEY:-}" ]]; then
    log "==> Reality public key (safe to reference in ops notes): ${REALITY_PUBLIC_KEY}"
  fi
}

config_has_vless() {
  local path="$1"
  [[ -f "${path}" ]] || return 1
  python3 - "${path}" "${INBOUND_TAG}" <<'PY'
import json, sys
path, tag = sys.argv[1], sys.argv[2]
with open(path, encoding="utf-8") as f:
    cfg = json.load(f)
for ib in cfg.get("inbounds") or []:
    if ib.get("protocol") == "vless" or ib.get("tag") == tag:
        sys.exit(0)
sys.exit(1)
PY
}

seed_xray_config_file() {
  if [[ ! -f "${EXAMPLE_CONFIG}" ]]; then
    die "missing example config (expected ${EXAMPLE_CONFIG})"
  fi

  if config_has_vless "${XRAY_CONFIG}"; then
    log "==> data/xray_config.json already has a VLESS inbound — leaving file as-is"
    return 0
  fi

  if [[ -f "${XRAY_CONFIG}" ]]; then
    log "==> data/xray_config.json has no VLESS inbound — will merge via API if reachable"
    return 0
  fi

  log "==> Seeding data/xray_config.json from example (placeholders → host secrets)"
  REALITY_PRIVATE_KEY="${REALITY_PRIVATE_KEY}" \
  REALITY_SHORT_ID="${REALITY_SHORT_ID}" \
  REALITY_SNI="${REALITY_SNI}" \
  REALITY_PORT="${REALITY_PORT}" \
  REALITY_DEST="${REALITY_DEST}" \
  INBOUND_TAG="${INBOUND_TAG}" \
  python3 - "${EXAMPLE_CONFIG}" "${XRAY_CONFIG}" <<'PY'
import json, os, sys
src, dst = sys.argv[1], sys.argv[2]
with open(src, encoding="utf-8") as f:
    cfg = json.load(f)
priv = os.environ["REALITY_PRIVATE_KEY"]
sid = os.environ["REALITY_SHORT_ID"]
sni = os.environ["REALITY_SNI"]
port = int(os.environ["REALITY_PORT"])
dest = os.environ["REALITY_DEST"]
tag = os.environ["INBOUND_TAG"]
for ib in cfg.get("inbounds") or []:
    if ib.get("tag") == "VLESS TCP REALITY" or ib.get("protocol") == "vless":
        ib["tag"] = tag
        ib["port"] = port
        rs = ib.setdefault("streamSettings", {}).setdefault("realitySettings", {})
        rs["privateKey"] = priv
        rs["shortIds"] = [sid]
        rs["serverNames"] = [sni]
        rs["dest"] = dest
with open(dst, "w", encoding="utf-8") as f:
    json.dump(cfg, f, indent=2)
    f.write("\n")
PY
  chmod 600 "${XRAY_CONFIG}"
  log "==> Wrote ${XRAY_CONFIG} (mode 600)"
}

api_token() {
  local resp
  resp="$(curl -sS -f -X POST "${BASE_URL}/api/admin/token" \
    -H 'Accept: application/json' \
    -H 'Content-Type: application/x-www-form-urlencoded' \
    --data-urlencode "username=${ADMIN_USER}" \
    --data-urlencode "password=${ADMIN_PASS}" \
    --data-urlencode 'grant_type=password' \
    --data-urlencode 'scope=' \
    --data-urlencode 'client_id=' \
    --data-urlencode 'client_secret=')"
  python3 -c 'import json,sys; print(json.load(sys.stdin)["access_token"])' <<<"${resp}"
}

inbounds_payload_has_vless() {
  local payload="$1"
  PAYLOAD="${payload}" python3 - <<'PY'
import json, os, sys
data = json.loads(os.environ["PAYLOAD"])
if isinstance(data, dict):
    if data.get("vless"):
        sys.exit(0)
    for v in data.values():
        if isinstance(v, list) and any(
            isinstance(i, dict)
            and (i.get("protocol") == "vless" or "vless" in str(i.get("tag", "")).lower())
            for i in v
        ):
            sys.exit(0)
elif isinstance(data, list) and any(
    isinstance(i, dict) and i.get("protocol") == "vless" for i in data
):
    sys.exit(0)
sys.exit(1)
PY
}

inbounds_has_vless() {
  local token="$1"
  local resp
  resp="$(curl -sS -f -H "Authorization: Bearer ${token}" -H 'Accept: application/json' \
    "${BASE_URL}/api/inbounds")"
  inbounds_payload_has_vless "${resp}"
}

build_inbound_json() {
  REALITY_PRIVATE_KEY="${REALITY_PRIVATE_KEY}" \
  REALITY_SHORT_ID="${REALITY_SHORT_ID}" \
  REALITY_SNI="${REALITY_SNI}" \
  REALITY_PORT="${REALITY_PORT}" \
  REALITY_DEST="${REALITY_DEST}" \
  INBOUND_TAG="${INBOUND_TAG}" \
  python3 - <<'PY'
import json, os
print(json.dumps({
  "tag": os.environ["INBOUND_TAG"],
  "listen": "0.0.0.0",
  "port": int(os.environ["REALITY_PORT"]),
  "protocol": "vless",
  "settings": {"clients": [], "decryption": "none"},
  "streamSettings": {
    "network": "tcp",
    "tcpSettings": {},
    "security": "reality",
    "realitySettings": {
      "show": False,
      "dest": os.environ["REALITY_DEST"],
      "xver": 0,
      "serverNames": [os.environ["REALITY_SNI"]],
      "privateKey": os.environ["REALITY_PRIVATE_KEY"],
      "shortIds": [os.environ["REALITY_SHORT_ID"]],
    },
  },
  "sniffing": {"enabled": True, "destOverride": ["http", "tls", "quic"]},
}))
PY
}

merge_inbound_via_api() {
  local token="$1"
  local tmp cfg_path inbound_path merged_path
  tmp="$(mktemp -d)"
  cfg_path="${tmp}/core.json"
  inbound_path="${tmp}/inbound.json"
  merged_path="${tmp}/merged.json"
  # shellcheck disable=SC2064
  trap "rm -rf '${tmp}'" RETURN

  curl -sS -f -H "Authorization: Bearer ${token}" -H 'Accept: application/json' \
    "${BASE_URL}/api/core/config" > "${cfg_path}"
  build_inbound_json > "${inbound_path}"

  INBOUND_TAG="${INBOUND_TAG}" python3 - "${cfg_path}" "${inbound_path}" "${merged_path}" <<'PY'
import json, os, sys
cfg_path, inbound_path, merged_path = sys.argv[1], sys.argv[2], sys.argv[3]
with open(cfg_path, encoding="utf-8") as f:
    cfg = json.load(f)
with open(inbound_path, encoding="utf-8") as f:
    new_ib = json.load(f)
tag = os.environ["INBOUND_TAG"]
inbounds = cfg.setdefault("inbounds", [])
replaced = False
for i, ib in enumerate(inbounds):
    if ib.get("tag") == tag or (
        ib.get("protocol") == "vless" and ib.get("port") == new_ib.get("port")
    ):
        if ib.get("settings", {}).get("clients") and not new_ib["settings"].get("clients"):
            new_ib["settings"]["clients"] = ib["settings"]["clients"]
        inbounds[i] = new_ib
        replaced = True
        break
if not replaced:
    inbounds.append(new_ib)
with open(merged_path, "w", encoding="utf-8") as f:
    json.dump(cfg, f)
PY

  log "==> PUT /api/core/config (merge VLESS TCP REALITY; private keys not printed)"
  curl -sS -f -X PUT "${BASE_URL}/api/core/config" \
    -H "Authorization: Bearer ${token}" \
    -H 'Accept: application/json' \
    -H 'Content-Type: application/json' \
    --data-binary @"${merged_path}" \
    | python3 -c 'import json,sys
cfg=json.load(sys.stdin)
tags=[ib.get("tag") for ib in (cfg.get("inbounds") or [])]
print(json.dumps({"inbound_tags": tags}, indent=2))
'
}

verify_inbounds() {
  local token="$1"
  log "==> GET ${BASE_URL}/api/inbounds"
  local resp
  resp="$(curl -sS -f -H "Authorization: Bearer ${token}" -H 'Accept: application/json' \
    "${BASE_URL}/api/inbounds")"
  PAYLOAD="${resp}" python3 - <<'PY'
import json, os
data = json.loads(os.environ["PAYLOAD"])
if isinstance(data, dict):
    summary = {}
    for k, v in data.items():
        if isinstance(v, list):
            summary[k] = [
                (i.get("tag") if isinstance(i, dict) else i) for i in v
            ]
        else:
            summary[k] = v
    print(json.dumps(summary, indent=2))
else:
    print(json.dumps(data, indent=2)[:2000])
PY
  if inbounds_payload_has_vless "${resp}"; then
    log "OK: GET /api/inbounds includes vless — Create User should offer VLESS"
    return 0
  fi
  die "GET /api/inbounds does not include vless after ensure step"
}

main() {
  log "==> MARZBAN_DIR=${MARZBAN_DIR}"
  ensure_secrets
  seed_xray_config_file

  if [[ "${SKIP_API}" == "1" ]]; then
    log "==> SKIP_API=1 — seeded file only. Start/recreate Marzban, then re-run without SKIP_API to verify."
    exit 0
  fi

  load_admin_from_env_file
  if [[ -z "${ADMIN_USER}" || -z "${ADMIN_PASS}" ]]; then
    die "set MARZBAN_ADMIN_USER/MARZBAN_ADMIN_PASS or SUDO_* in ${MARZBAN_DIR}/.env for API verify"
  fi

  log "==> Waiting for Marzban API at ${BASE_URL}"
  local i
  for i in $(seq 1 30); do
    if curl -sS -o /dev/null -f "${BASE_URL}/docs" 2>/dev/null \
      || curl -sS -o /dev/null "${BASE_URL}/api/system" 2>/dev/null; then
      break
    fi
    sleep 2
  done

  local token
  token="$(api_token)" || die "admin token request failed"

  if inbounds_has_vless "${token}"; then
    log "==> VLESS already present in /api/inbounds"
    verify_inbounds "${token}"
    exit 0
  fi

  log "==> VLESS missing — merging inbound via core config API"
  merge_inbound_via_api "${token}"
  sleep 2
  verify_inbounds "${token}"
}

main "$@"
