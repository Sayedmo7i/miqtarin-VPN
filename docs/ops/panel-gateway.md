# PanelGateway — Laravel ↔ Marzban

> **ADR:** [0014 — One Marzban user per Account](../adr/0014-one-marzban-user-per-account.md)

Laravel owns entitlements and queues; Marzban owns tunnel users. `PanelGateway` is the seam between them.

## Behaviour

| Event | Panel sync |
|--------|------------|
| Purchase → first **active** entitlement | `PUT`/`POST /api/user` with quota, expiry, proxies from Package |
| Purchase → **queued** only | No sync (Active unchanged) |
| Queue advance → new active | Re-sync for the promoted Package |
| Queue advance → no successor | Sync **disabled** user (no active entitlement) |

Each Account stores `users.marzban_username` (e.g. `mq_{id}`), created on first sync.

## Code layout (`apps/api`)

- `App\Services\Panel\PanelGateway` — interface
- `MarzbanPanelGateway` — production HTTP (token → create/update user)
- `FakePanelGateway` — records sync calls in PHPUnit (`APP_ENV=testing`)
- `MarzbanUserPayloadBuilder` — maps Entitlement + Package to Marzban JSON
- Config: `config/marzban.php` / env `MARZBAN_*`

## Live smoke (ops)

After configuring App Host env vars (`MARZBAN_BASE_URL`, `MARZBAN_ADMIN_USER`, `MARZBAN_ADMIN_PASS`):

1. Run Marzban API smoke: `scripts/marzban/smoke-api.sh` (see [marzban-vpn-host.md](./marzban-vpn-host.md)).
2. Purchase a package via API for a test user; confirm Marzban user `mq_{id}` shows matching `data_limit` and `expire`.
3. Queue a second package, expire or exhaust the first, advance queue; confirm the same Marzban username updates to the new package limits.

PHPUnit never hits a live panel — use `FakePanelGateway` assertions in `PanelGatewaySyncTest` and `StoreEntitlementTest`.