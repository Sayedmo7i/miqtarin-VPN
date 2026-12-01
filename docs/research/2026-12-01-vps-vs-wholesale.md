# VPS vs wholesale for MVP (quick research)

Date: 2026-12-01

## Question

Is there a cheap wholesale/reseller path that beats buying our own VPS for a Package-based VLESS app with fixed Connection Profiles?

## Finding

**Own VPS wins for this product.** Wholesale only helps if we want multi-location + managed IP rotation and accept per-account COGS and less control over SNI/templates.

## Evidence

### Own VPS (self-host Panel)

| Source | Signal |
| --- | --- |
| [Contabo pricing](https://contabo.com/en-us/pricing/) | Cloud VPS 4: 4 vCPU / 8 GB / 100 GB SSD / unlimited traffic\* — **€4.40/mo** (incl. VAT on page; promo first 24 months shown) |
| [Hetzner Cloud](https://hetzner.com/cloud/) | Entry cloud plans in the ~€4–6/mo class (exact SKU availability varies by region) |
| [VPNSmith V2Ray/Xray VPS guide](https://www.vpnsmith.com/en/blog/best-vps-for-v2ray-2026) | Xray is light; pick location, IP reputation, traffic, and easy IP replace over raw specs |

### Wholesale / white-label

| Source | Signal |
| --- | --- |
| [Vox white-label](https://vox-vpn.com/white-label-vpn) | **$1.49**/active account/mo (1–999); VLESS available; up to 5 devices; unlimited traffic; free 10-account 30-day pilot |
| [VPNresellers pricing help](https://www.vpnresellers.com/help/pricing/price-per-vpn) | **$1.99**/active account/mo (1–999); VLESS via API |

### Rough COGS sketch (illustrative)

| Active paying Customers | Own VPS (~€5/mo) | Vox @$1.49 | VPNresellers @$1.99 |
| --- | ---: | ---: | ---: |
| 10 | ~€5 | ~$15 | ~$20 |
| 50 | ~€5 | ~$75 | ~$100 |
| 200 | ~€5 (+ maybe 2nd node later) | ~$298 | ~$398 |

## Fit to our constraints

- Fixed Connection Profile / SNI (e.g. `ea.com`): needs Panel-level control → **own VPS**.
- Package = traffic + duration + device limit from Admin: native on Marzban/3X-UI-style Panels → **own VPS**.
- Wholesale still useful later for multi-country exits or burned-IP automation if ops cost exceeds VPS sprawl.

## Recommendation

Proceed with **one EU VPS (Hetzner or Contabo)** + self-hosted Panel. Do not integrate wholesale for MVP.
