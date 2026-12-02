#!/usr/bin/env bash
# Wrapper — canonical script ships with deploy/marzban for /opt/muqtaren-marzban copies.
set -euo pipefail
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
exec "${ROOT}/deploy/marzban/ensure-vless-reality-inbound.sh" "$@"
