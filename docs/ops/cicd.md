# CI/CD — MUQTAREN VPN (GitHub Actions → App Host)

> **Goal:** replace manual SSH rsync with automated checks + allowlisted deploys.  
> **Hosts:** `vpn.api.muqtaren.com` · `vpn.muqtaren.com` · `admin.vpn.muqtaren.com` (same Next process)  
> **Server IP (Hostinger DNS A):** `187.126.11.41`  
> **Safety:** never deploy into other aaPanel client roots on the shared VPS.

---

## 1. Pipelines

| Workflow | Trigger | What it does |
|----------|---------|--------------|
| [`.github/workflows/ci.yml`](../../.github/workflows/ci.yml) | PR + push to `main` (path-filtered) | `apps/api`: Composer + Pint + PHPUnit · `apps/web`: `tsc` + lint + Vitest |
| [`.github/workflows/deploy-muqtaren.yml`](../../.github/workflows/deploy-muqtaren.yml) | push to `main` (api/web/deploy paths) **or** manual `workflow_dispatch` | SSH → [`deploy/muqtaren/remote-deploy.sh`](../../deploy/muqtaren/remote-deploy.sh) |

Deploy concurrency is serialized (`deploy-muqtaren-production`) so two pushes cannot interleave composer/npm on the same roots.

---

## 2. DNS (Hostinger) — expected A records

From the Hostinger DNS panel for `muqtaren.com` (do **not** delete MX/SPF/DKIM mail records):

| Type | Name | Points to |
|------|------|-----------|
| A | `@` / `www` | existing marketing site (unchanged) |
| A | `vpn` | `187.126.11.41` → `vpn.muqtaren.com` |
| A | `vpn.api` | `187.126.11.41` → `vpn.api.muqtaren.com` |
| A | `admin.vpn` | `187.126.11.41` → `admin.vpn.muqtaren.com` |
| A | `marzban` | VPN panel (untouched by this CD) |

After DNS propagates, issue Let's Encrypt for `vpn.muqtaren.com` + `admin.vpn.muqtaren.com` in aaPanel (replace the temporary self-signed cert under `/www/server/panel/vhost/cert/vpn.muqtaren.com/`).

---

## 3. One-time server bootstrap (already partly done)

1. API root: `/www/wwwroot/vpn.api.muqtaren.com` with production `.env` (never committed).
2. Web root: `/www/wwwroot/vpn.muqtaren.com` with `.env.production` (`SESSION_SECRET`, `API_BASE_URL`, hosts).
3. systemd unit: `muqtaren-web.service` listening on `127.0.0.1:3055` (**not** 3000 — reserved for client `seha_v2`).
4. Nginx vhosts only for MUQTAREN hostnames; other sites untouched.
5. Composer ≥ 2.2 at `/usr/local/bin/composer`.

---

## 4. GitHub secrets + environment

Create GitHub Environment **`production`** (optional reviewers/wait timer).

| Secret | Example | Notes |
|--------|---------|-------|
| `MUQTAREN_DEPLOY_HOST` | `187.126.11.41` | App Host public IP |
| `MUQTAREN_DEPLOY_USER` | `root` or `deploy` | Prefer a locked-down deploy user |
| `MUQTAREN_DEPLOY_SSH_KEY` | private key PEM | **Deploy key** — do not use your interactive password in CI |

> **Bootstrap status (2026-12-03):** repository Actions secrets `MUQTAREN_DEPLOY_*` were created and the matching ed25519 public key was installed on the App Host as `github-actions-muqtaren-deploy`. Rotate via `ssh-keygen` + `gh secret set` if the key is ever exposed.

### Generate / rotate a deploy key

On a trusted machine:

```bash
ssh-keygen -t ed25519 -C "github-actions-muqtaren-deploy" -f ./muqtaren-deploy -N ""
```

On the App Host, append **only** the public key to the deploy user's `~/.ssh/authorized_keys`.

In the GitHub repo → **Settings → Secrets and variables → Actions** (or Environment `production`):

```bash
gh secret set MUQTAREN_DEPLOY_HOST --env production --body '187.126.11.41'
gh secret set MUQTAREN_DEPLOY_USER --env production --body 'root'
gh secret set MUQTAREN_DEPLOY_SSH_KEY --env production < muqtaren-deploy
```

Then delete the local private key copy after upload (keep a sealed backup offline if needed).

---

## 5. Day-to-day usage

1. Open PR → CI must be green.
2. Merge to `main` → CD deploys `TARGET=all` for the merge SHA.
3. Or **Actions → Deploy MUQTAREN → Run workflow** and pick `api` / `web` / `all`.

Post-deploy smoke (also run by the remote script):

```bash
curl -fsS https://vpn.api.muqtaren.com/api/health
curl -fsS https://vpn.muqtaren.com/api/health
curl -fsS -o /dev/null -w "%{http_code}\n" https://admin.vpn.muqtaren.com/login
```

---

## 6. What CD will never do

- Modify `/www/wwwroot/seha_v2`, `/www/wwwroot/muqtaren` (old Node site on `:9000`), travel/client sites, or Marzban under `/opt`.
- Restart global PHP-FPM or reboot nginx (only `nginx -t` / reload if an operator edits MUQTAREN vhosts manually).
- Invent or overwrite missing `.env` / `.env.production` secrets.
- Delete live SQLite files under `apps/api/database/*.sqlite` (explicitly excluded from rsync).

---

## 7. Related runbooks

- [app-host-deploy.md](./app-host-deploy.md) — first-time Laravel site
- [web-deploy.md](./web-deploy.md) — Next.js / CSP / host isolation
- [web-security-audit.md](./web-security-audit.md) — pre-launch hardening
