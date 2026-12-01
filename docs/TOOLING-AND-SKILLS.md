# MUQTAREN VPN — Skills, tools & free services (pre-plan)

Discussion draft before ticketed implementation plan.  
Goal: every future ticket can cite **skills**, **repos/docs**, and **free services**.

---

## 1. Already in this repo (`.agents/skills/`)

| Skill | Use for |
|---|---|
| `mo7i` / `mo7i-project-setup` | Orchestration, audits, discover/learn |
| `muqtaren-brand` | RTL, colors, Egyptian copy, Admin/app UI |
| `research` | Docs/API fact-finding into `docs/research/` |
| `grill-me` / writing-* / handoff / teach | Planning & docs (done for now) |

**Gap:** no Flutter, Laravel, TDD, security, to-spec/to-tickets, implement skills in project scope yet (many exist globally under `~/.claude/skills`).

---

## 2. Recommended skills to install into the project

### A. Workflow (Matt Pocock — already available globally; copy/learn into project)

| Skill | When tickets use it |
|---|---|
| `to-spec` | Freeze PRODUCT/SPEC from `DECISIONS.md` |
| `to-tickets` | Break plan into detailed tickets (with tooling notes) |
| `implement` / `implement-spec` | Execute a ticket against the spec |
| `tdd` | API/Wallet/SMS matcher tests first |
| `codebase-design` | Monorepo layout `apps/mobile` + `apps/api` |
| `domain-modeling` | Keep GLOSSARY/ADRs honest while coding |
| `security-audit` | Webhook secrets, auth, wallet races |
| `prototype` | Admin or Connect UI spikes |
| `pr` | Shipping PRs later |

### B. Stack specialists (from skills.sh — install if you approve)

| Skill | Installs (approx) | Why |
|---|---|---|
| `jeffallan/claude-skills@laravel-specialist` | ~24.5K | Laravel API/Admin patterns |
| `laravel/boost@laravel-best-practices` | ~2.8K | Official-ish Laravel guidance |
| `affaan-m/ecc@laravel-security` | ~14.7K | Auth, webhooks, wallet hardening |
| `affaan-m/ecc@laravel-tdd` | ~13.2K | Feature tests for recharge/purchase |
| `flutter/agent-plugins@flutter-apply-architecture-best-practices` | ~48.6K | App structure |
| `flutter/agent-plugins@flutter-setup-localization` | ~41.1K | Egyptian Arabic (`ar`) |
| `flutter/agent-plugins@flutter-setup-declarative-routing` | ~42.2K | Auth → Home → Connect flows |
| `flutter/agent-plugins@flutter-add-widget-test` | ~44.3K | UI tests |
| `flutter/agent-plugins@flutter-use-http-package` | ~40.3K | Talking to Laravel API |

Optional later: `flutter-build-responsive-layout`, `laravel-patterns`, Spatie PHP guidelines.

---

## 3. Free / open services & software by workstream

### 3.1 VPN Host (Marzban)

| Item | Cost | Link / note |
|---|---|---|
| Marzban | Free (AGPL) | https://github.com/Gozargah/Marzban |
| Install script | Free | Marzban-scripts `marzban.sh` |
| API docs | Free | Enable `DOCS=True` → `/docs` ; https://gozargah.github.io/marzban/en/docs/api |
| PHP API samples | Free | https://github.com/Gozargah/Marzban/discussions/36 |
| Xray-core | Free | Bundled/used by Marzban |
| Certbot / panel SSL | Free | Let's Encrypt on VPN Host domain |
| VPS itself | Paid (~€4–6/mo) | Contabo / Hetzner — see `docs/research/2026-12-01-vps-vs-wholesale.md` |

### 3.2 App Host (aaPanel + Laravel)

| Item | Cost | Link / note |
|---|---|---|
| aaPanel | Free tier | Already running |
| Laravel | Free (MIT) | https://laravel.com |
| Laravel Sanctum | Free | Mobile API tokens |
| Laravel Socialite | Free | Google login |
| MySQL/MariaDB via aaPanel | Free | On App Host |
| Redis (optional queues) | Free self-host | Wasender/OTP jobs, SMS match jobs |
| Let's Encrypt via aaPanel | Free | HTTPS for API/Admin |
| Cloudflare (DNS + proxy) | Free plan | WAF-ish basics, hide origin IP |
| Cloudflare Tunnel | Free | Alternate public HTTPS / no open ports — https://developers.cloudflare.com/tunnel/ |
| ngrok | Free tier | Dev-only SMS webhook testing |
| Mailpit / Log viewer | Free | Local/dev mail & logs |

### 3.3 Notifications

| Item | Cost | Link / note |
|---|---|---|
| WasenderAPI | Paid session plans (cheap) | https://wasenderapi.com/ — OTP + alerts (not free forever; free trial/no CC claimed on site) |
| Official Laravel SDK | Free | Listed on Wasender homepage |

### 3.4 SMS Bridge (payments)

| Item | Cost | Link / note |
|---|---|---|
| SMS Forwarder (Android) | Free on Play | `com.idrod.smsforwarder` (per payment spec) |
| Spare Android phone + SIM | Hardware | Always-on + ignore battery optimizations |
| Spec in-repo | — | `docs/specs/sms-payment-bridge.md` |
| Regex test: regex101 | Free | Validate Vodafone AR/EN & Banque Misr patterns |

### 3.5 Flutter clients (Android + Windows)

| Item | Cost | Link / note |
|---|---|---|
| Flutter SDK | Free | https://flutter.dev |
| Android Studio / SDK | Free | Emulator + APK sideload (no Play fee for sideload MVP) |
| Windows build toolchain | Free | Visual Studio Build Tools |
| **flutter_sing_box** | Free (GPL-3.0) | https://pub.dev/packages/flutter_sing_box — Android VpnService + Windows service; matches our platforms |
| sing-box core | Free (GPL) | Upstream proxy engine |
| Alternative plugins | Mixed | `sing_box` (pub.dev) Android-strong; some multi-platform SDKs have paid desktop/iOS tiers — prefer GPL free path for MVP |
| Google Fonts: Tajawal / Inter | Free | MUQTAREN brand typography |
| Lucide icons | Free | Brand icon rule |
| Firebase Crashlytics | Free tier | Optional crash reports |
| Play Console | $25 one-time | Only if publishing to Play (sideload APK can wait) |
| Microsoft Store | Optional paid | Sideload `.exe`/MSIX first |

**License note:** GPL tunnel plugins may require open-sourcing corresponding parts if you distribute a linked binary — record in `THIRD_PARTY.md` at implement time.

### 3.6 Auth / Google

| Item | Cost | Link / note |
|---|---|---|
| Google Cloud OAuth client | Free | Google Cloud Console → OAuth 2.0 Client IDs |
| Socialite Google driver | Free | Laravel package |

### 3.7 Design / brand

| Item | Cost | Link / note |
|---|---|---|
| `muqtaren-brand` skill | In repo | `DESIGN.md`, voice, logo rules |
| Tajawal + Inter | Free | Google Fonts |
| Figma | Free tier | Optional wireframes before Flutter |

### 3.8 Dev / QA utilities

| Item | Cost | Link / note |
|---|---|---|
| Postman / Insomnia / Bruno | Free | Laravel + Marzban API |
| GitHub | Free | Repo, Actions later |
| Pest / PHPUnit | Free | Laravel tests |
| flutter_test / integration_test | Free | Client tests |
| Mailhog/Mailpit | Free | Dev email |
| SQLite for CI | Free | Fast API tests |

---

## 4. Suggested ticket template (for later plan)

Each ticket will include:

```markdown
## Goal
## Domain terms (GLOSSARY)
## Skills to load
## Free tools / services / docs (links)
## Acceptance criteria
## Evidence (commands/tests)
```

---

## 5. Installed in project (2026-12-01)

Total under `.agents/skills/`: **114** skills. Lockfile: `skills-lock.json`.

| Pack | Source | Notes |
|---|---|---|
| Matt Pocock | `mattpocock/skills --skill '*'` | Full set incl. `to-spec`, `to-tickets`, `implement`, `tdd`, `grill-*`, … |
| Impeccable | `pbakaus/impeccable` | Skill `impeccable` installed. Separate catalog entry `teach-impeccable` did **not** resolve as its own SKILL in the repo (only `impeccable` listed). |
| Claude Design | `anthropics/skills` | `frontend-design`, `canvas-design`, `brand-guidelines`, `theme-factory`, `algorithmic-art`, `web-artifacts-builder` |
| pstack | `backnotprop/pstack --skill '*'` | Full published set incl. `setup-pstack`, `poteto-mode`, `arena`, `unslop`, … |
| T1 stack | laravel + flutter plugins | `laravel-specialist`, `laravel-security`, flutter architecture/localization/routing/http/widget-test |
| Product brand | already present | `muqtaren-brand` |

**Client engine decision:** `flutter_sing_box` — ADR [`0016`](adr/0016-flutter-sing-box-client-engine.md).
