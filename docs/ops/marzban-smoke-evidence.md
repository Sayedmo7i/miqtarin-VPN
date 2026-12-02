# Marzban live smoke — evidence (issue #3)

**Date:** 2026-12-01  
**Environment:** VPN Host `marzban.muqtaren.com` (aaPanel + Docker `muqtaren-marzban`)

## Result

| Step | Status |
|------|--------|
| Dashboard reachable | **PASS** — `https://marzban.muqtaren.com/dashboard/` → HTTP 200 |
| Admin token `POST /api/admin/token` | **PASS** |
| Create + read user via API (`scripts/marzban/smoke-api.sh`) | **PASS** |
| VLESS inbound present | **PASS** — `VLESS TCP REALITY` on port **8443**, SNI `ea.com` |
| App Host kept separate | **PASS** — Marzban only under `/opt/muqtaren-marzban`; panel proxied; sites/t3code untouched |

## Commands used (operator)

```bash
export MARZBAN_BASE_URL=https://marzban.muqtaren.com
export MARZBAN_ADMIN_USER='…'
export MARZBAN_ADMIN_PASS='…'
./scripts/marzban/smoke-api.sh
```

Sample success line:

```text
OK: token + create + read succeeded for user muqtaren_smoke_<timestamp>
```

Created smoke user includes a Reality share link on `marzban.muqtaren.com:8443` with `sni=ea.com`.

## Notes

- Panel listens inside Docker with TLS on container `:8000`, published as `127.0.0.1:18000`; Nginx terminates public HTTPS and proxies to that upstream.
- VLESS tunnel publishes `0.0.0.0:8443→8443` (not 443) to avoid colliding with aaPanel site vhosts.
- After compose recreates, confirm Core still has the VLESS inbound (Create User should show VLESS selectable).
