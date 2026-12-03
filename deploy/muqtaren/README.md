# MUQTAREN App Host deploy (CI/CD)

Safe deploy helpers for **MUQTAREN only** on the shared aaPanel VPS.

| Path | Purpose |
|------|---------|
| `remote-deploy.sh` | Runs **on the App Host**. Syncs `main`/SHA into allowlisted roots, migrates API, builds web, restarts `muqtaren-web`. |
| GitHub Actions | [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) + [`.github/workflows/deploy-muqtaren.yml`](../../.github/workflows/deploy-muqtaren.yml) |

## Allowlist (hard)

Touches **only**:

- `/www/wwwroot/vpn.api.muqtaren.com`
- `/www/wwwroot/vpn.muqtaren.com`
- `systemctl restart muqtaren-web`

Never touches: `seha_*`, `revan*`, `vendor*`, old `/www/wwwroot/muqtaren`, `marzban.*`, other nginx vhosts, Marzban Docker.

## Manual smoke (same script CI uses)

```bash
# SSH to App Host
REF=main TARGET=all bash /www/wwwroot/vpn.api.muqtaren.com/deploy/muqtaren/remote-deploy.sh
```

Docs: [`docs/ops/cicd.md`](../../docs/ops/cicd.md)
