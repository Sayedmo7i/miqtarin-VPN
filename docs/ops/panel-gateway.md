# PanelGateway — Laravel ↔ Marzban

> **ADR:** [0014 — One Marzban user per Account](../adr/0014-one-marzban-user-per-account.md)

Laravel owns entitlements and queues; Marzban owns tunnel users. `PanelGateway` is the seam between them.

## Behaviour

| Event | Panel sync |
|--------|------------|
| Purchase → first **active** entitlement | `PUT`/`POST /api/user` with quota, expiry, proxies/inbounds from Package |
| Purchase → **queued** only | No sync (Active unchanged) |
| Queue advance → new active | Re-sync for the promoted Package |
| Queue advance → no successor | Sync **disabled** user (no active entitlement) |

Each Account stores `users.marzban_username` (e.g. `mq_{id}`), created on first sync. After a successful sync, Laravel stores `users.marzban_vless_uuid` from Marzban’s `proxies.vless.id` so Export/Connect reuse the same client id (ADR 0014: one panel user per Account).

Synced user payload highlights:

- `proxies.vless` — empty object or `{ "id": "<uuid>" }` when already known
- `inbounds.vless` — tags from `MARZBAN_VLESS_INBOUNDS` (default `VLESS TCP REALITY`, Reality / SNI `ea.com` on the panel)
- `data_limit` / `expire` — from the Active Entitlement
- `note` — ops hint `muqtaren:concurrent=N;security=reality;sni=ea.com` (Marzban has no first-class concurrent field; enforce sessions on the inbound/Xray side)

## Env (`apps/api`)

Set on the **App Host** only. Do **not** commit passwords or a populated `.env`.

| Variable | Purpose | Live example |
|----------|---------|--------------|
| `MARZBAN_BASE_URL` | Marzban origin (no trailing slash) | `https://marzban.muqtaren.com` |
| `MARZBAN_ADMIN_USER` | Admin API username | *(host secret)* |
| `MARZBAN_ADMIN_PASS` | Admin API password | *(host secret)* |
| `MARZBAN_VERIFY_SSL` | TLS verify for outbound HTTP | `true` |
| `MARZBAN_VLESS_INBOUNDS` | Comma-separated inbound tags on Marzban | `VLESS TCP REALITY` |

See `apps/api/.env.example` and `apps/api/config/marzban.php`.

## Code layout (`apps/api`)

- `App\Services\Panel\PanelGateway` — interface
- `MarzbanPanelGateway` — production HTTP (admin token → create/update user)
- `FakePanelGateway` — records sync calls in PHPUnit (`APP_ENV=testing`)
- `MarzbanUserPayloadBuilder` — maps Entitlement + Package to Marzban JSON
- `UserPanelSyncService` — records `last_panel_synced_at` / `last_panel_sync_error`
- Bound in `AppServiceProvider`: Fake in `testing`, Marzban otherwise

## Live smoke (ops)

Deploy App Host first: [app-host-deploy.md](./app-host-deploy.md). Then set env vars (`MARZBAN_BASE_URL=https://marzban.muqtaren.com`, `MARZBAN_ADMIN_USER`, `MARZBAN_ADMIN_PASS`, `MARZBAN_VLESS_INBOUNDS`):

1. Confirm App Host HTTPS + Sanctum: `APP_BASE_URL=https://YOUR_APP_HOST ./scripts/app-host/smoke-https.sh`.
2. Confirm the VLESS Reality inbound exists on the VPN Host (tag must match `MARZBAN_VLESS_INBOUNDS`; SNI `ea.com`). See [marzban-vpn-host.md](./marzban-vpn-host.md).
3. Run Marzban API smoke:

   ```bash
   export MARZBAN_BASE_URL=https://marzban.muqtaren.com
   export MARZBAN_ADMIN_USER='...'
   export MARZBAN_ADMIN_PASS='...'
   ./scripts/marzban/smoke-api.sh
   ```

4. Purchase a package via API for a test user; confirm Marzban user `mq_{id}` shows matching `data_limit`, `expire`, and `inbounds.vless` includes `VLESS TCP REALITY`.
5. Queue a second package, expire or exhaust the first, advance queue; confirm the **same** Marzban username updates to the new package limits (not a second user).

PHPUnit never hits a live panel — use `Http::fake` around `MarzbanPanelGateway` and `FakePanelGateway` assertions in `PanelGatewaySyncTest` and purchase/queue paths in `StoreEntitlementTest`.
