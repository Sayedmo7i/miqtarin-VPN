# App Host deploy assets

Laravel (`apps/api`) on App Host — **not** Marzban.

| File | Purpose |
|------|---------|
| `deploy.sh` | `composer install`, migrate, config/route/view cache |
| `nginx-site.conf.example` | Sample HTTPS Nginx vhost (document root → `apps/api/public`) |

Full runbook (aaPanel **or** separate VPS) + Sanctum HTTPS smoke:

→ [`docs/ops/app-host-deploy.md`](../../docs/ops/app-host-deploy.md)

Smoke script: [`scripts/app-host/smoke-https.sh`](../../scripts/app-host/smoke-https.sh)

CI/CD (GitHub Actions, MUQTAREN paths only): [`docs/ops/cicd.md`](../../docs/ops/cicd.md) · [`../muqtaren/`](../muqtaren/)
