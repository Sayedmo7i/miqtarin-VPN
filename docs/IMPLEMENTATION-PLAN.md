# MUQTAREN VPN — Implementation plan (MVP)

## Why ~114 skills (and why it’s fine)

You asked to install **whole packs** (all Matt Pocock + all pstack + Impeccable + Claude Design + Laravel/Flutter). Each pack is many small skill folders → **114 on disk**.

That does **not** mean 114 run every turn. The agent loads **only the few skills named for the current ticket** (usually 2–5). Extra skills are a toolbox on the shelf.

If you want a leaner shelf later, we can prune unused packs; it does not block planning.

## Phases

| Phase | Goal | Demo |
|---|---|---|
| **P0** | Repo scaffold + App Host Laravel skeleton + VPN Host Marzban reachable | `php artisan` health + Marzban `/docs` token |
| **P1** | Auth + Wasender OTP + Wallet ledger | Register/login + phone OTP + balance 0 |
| **P2** | SMS Bridge recharge | Transfer → SMS → Wallet credit (or awaiting_match → retroactive) |
| **P3** | Store + Package + Entitlement queue + Marzban sync | Buy Package → Active user on Panel |
| **P4** | Flutter shell (AR/RTL/brand) + API client | Login + see Wallet/Store |
| **P5** | Connect (sing-box) Android+Windows + Export Profile | One-tap Connect / iOS copy link |
| **P6** | Admin polish + ops hardening | Gateways, SMS logs, manual approve, monitoring notes |

## Primary skills used while building (not all 114)

| Area | Skills to open |
|---|---|
| Spec/tickets | `to-spec`, `to-tickets`, `domain-modeling` |
| API | `laravel-specialist`, `laravel-security`, `tdd`, `implement` |
| App UI | `flutter-apply-architecture-best-practices`, `flutter-setup-localization`, `muqtaren-brand`, `impeccable`, `frontend-design` |
| Hard problems | `poteto-mode` / `arena` only when stuck |
| Shipping | `pr`, `code-review` |

## Free / cheap tools (recurring)

See `docs/TOOLING-AND-SKILLS.md`. Highlights: Marzban, Laravel, Flutter, `flutter_sing_box`, Cloudflare free, Let's Encrypt, SMS Forwarder, Wasender (session fee), Contabo/Hetzner VPS (~€5).
