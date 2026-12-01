# Marzban vs 3X-UI (plain comparison)

For MUQTAREN VPN operators — not a deep benchmark.

| | **Marzban** | **3X-UI** |
|---|---|---|
| What it is | Modern panel built around multi-user VPN + **API** | Forked Xray UI, popular for quick manual setups |
| Best at | Apps/backends that create users, quotas, expiry automatically | Humans clicking in a dashboard to make links |
| Fit to our Store/Wallet/queue | Strong — Laravel can provision Entitlements over API | Weaker — more scraping/ad-hoc hooks |
| Who sees it | Only our server/Admin integration | Often the operator living inside the UI |

**For us:** Laravel Admin = اللوحة المخصصة للعملاء والمدفوعات. Marzban = محرّك السيرفر على VPN Host. لو حبينا نغيّر لاحقًا، نعزل الربط خلف واجهة `PanelGateway`.
