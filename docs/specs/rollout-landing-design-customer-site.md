# Spec: Roll landing design system across the customer site

Synthesized from the approved scroll-cinema landing on `/`, conversation decisions (Arabic-first كونفج copy, dark default + light theme, fixed brand chrome, payment marks, light motion), `PRODUCT.md`, `GLOSSARY.md`, `docs/WEBSITE-PLAN.md`, and MUQTAREN brand rules.

## Problem Statement

The public landing at `https://vpn.muqtaren.com/` now uses an Arabic-first, brand-aligned design (Tajawal, fixed logo chrome, كونفج language, live Packages, Vodafone Cash / InstaPay marks, dual theme with dark default, light scroll motion). The rest of the customer site still feels like a separate product: older storefront/auth/portal/guide layouts, uneven chrome, leftover technical jargon in Customer-facing copy, and motion or density that does not match the landing. Visitors who click from `/` into Packages, Download, Guides, Login, Register, or Portal lose continuity and trust.

## Solution

Apply one shared customer design system—chrome, tokens, typography, payment marks, كونفج-first public copy, dual theme, and light purposeful motion—to every Customer-facing page on `vpn.muqtaren.com`, without rebuilding product logic or inventing new APIs. Landing keeps its chapter composition; other surfaces adopt the same visual and verbal system with light motion only (no long scroll pins). Admin on `admin.vpn.muqtaren.com` stays out of this rollout.

## User Stories

1. As a Visitor, I want every public page to feel like the same MUQTAREN product as the landing, so that navigation does not feel like jumping to another site.
2. As a Visitor, I want dark theme by default and a working light theme on every customer page, so that day/night browsing stays comfortable and consistent.
3. As a Visitor, I want the brand logo always visible in a fixed header (and watermark where appropriate on marketing pages), so that the site never looks unbranded.
4. As a Visitor reading Arabic, I want Tajawal as the primary UI typeface on all customer pages, so that the site reads as Egyptian Arabic-first rather than generic Latin UI.
5. As a Visitor, I want public copy to say كونفج instead of VLESS / SHA jargon / Export Profile engineering terms, so that I understand what I buy and download without technical literacy.
6. As a Visitor on `/packages`, I want live Package cards with quota, duration, devices, EGP price, and كونفج-included messaging matching the landing tone, so that I can choose a Package confidently.
7. As a Visitor on `/download`, I want platform cards for Android, Windows, and iOS كونفج guidance with the same visual density and plain language as the landing, so that download feels like a continuation of the story.
8. As a Visitor on `/guides` and guide articles, I want the same header/footer, theme, and Arabic voice, so that help content feels on-brand and readable.
9. As a Visitor on the Vodafone Cash / InstaPay guide, I want the same payment marks used on the landing, so that I recognize how to top up.
10. As a Visitor on FAQ, I want answers that use كونفج and Wallet language consistently, so that I am not bounced between two vocabularies.
11. As a Visitor on `/login` and `/register`, I want Auth screens that share brand chrome, tokens, and light motion, so that signing up does not feel like a third-party form.
12. As a Customer on `/portal`, I want Wallet, Recharge, Package purchase, Entitlements, and كونفج (Export Profile) delivery to use the shared design system, so that the Operate surface feels like the same product after purchase.
13. As a Customer exporting for iPhone, I want portal كونفج copy and QR/copy actions to match the landing explanation of كونفج, so that I know what I am pasting into a third-party client.
14. As a Customer submitting a Recharge Request, I want Payment Gateway choices shown with the vendored فودافون كاش / إنستاباي marks, so that I pick the right channel quickly.
15. As a Visitor with reduced motion preference, I want every rolled-out page to respect `prefers-reduced-motion`, so that the site stays usable without heavy animation.
16. As a mobile Visitor, I want touch targets ≥44px, RTL logical layout, and no horizontal overflow on every customer route, so that the site works on Egyptian phone viewports.
17. As a keyboard user, I want visible Emerald focus rings on interactive controls across pages, so that I can navigate without a pointer.
18. As a Visitor hitting a 404, I want a branded not-found page aligned with the new system, so that errors still feel like MUQTAREN.
19. As a Visitor, I want SiteHeader navigation (Packages, Download, Guides, account CTAs) to match the landing cinema-bar visual language, so that chrome is one system.
20. As a Visitor, I want SiteFooter links and brand blurb to use the same voice and tokens, so that page ends do not regress to the old look.
21. As a Visitor comparing Packages, I want payment and كونفج assurances near purchase CTAs, so that trust signals travel with the buy path.
22. As a Customer with an Active Entitlement, I want portal status chips and timelines re-themed to `--mq-*` without invented colors, so that Operate UI stays on brand.
23. As an implementer, I want dead legacy landing components removed or clearly unused only after alternatives are verified, so that the codebase does not keep two marketing systems.
24. As an SEO visitor, I want public metadata descriptions soft-aligned to كونفج language without breaking sitemap or CSP, so that search snippets match the product voice.
25. As a regression checker, I want existing Playwright suites for packages, download, guides, auth, and portal to keep passing after visual rollout, so that behavior does not break while design unifies.
26. As a Visitor, I want light motion only outside `/` (short entrances, no long pins, no Lenis-style lag), so that Operate and Read pages stay fast after the landing motion feedback.
27. As a brand steward, I want Lucide-only icons at 24×24 stroke 1.75 and MUQTAREN palette only, so that library imports never ship raw third-party theming.
28. As a Visitor opening Google auth callback, I want the intermediate screen to stay on-brand, so that OAuth return does not flash an unstyled shell.
29. As a Customer, I want loading and empty states (packages offline/empty, releases pending) to use the shared empty/error patterns, so that failure modes still look intentional.
30. As a product owner, I want Admin host pages excluded from this rollout, so that operator density and Zero Trust console work are not delayed by marketing redesign.

## Implementation Decisions

### Seams (confirmed)

Rollout is organized around four seams. Tests assert Customer-visible behavior at these seams; prefer existing Playwright + vitest suites over new framework seams.

1. **CustomerChrome** — Shared header/footer/theme/type/copy tokens for all customer routes; landing cinema-bar must remain visually compatible with SiteHeader rules (logo, ThemeToggle, dark default).
2. **PersuadePages** — `/packages` and `/download` adopt landing visual density, payment marks, كونفج copy, and light motion without scroll-cinema pinning.
3. **GuidesRead** — `/guides` hub and guide articles (`faq`, `vodafone-instapay`, `verify-download`, `export-profile-ios`) adopt chrome + Arabic voice; payment guide reuses vendored payment marks; iOS guide uses كونفج in Customer copy while internal glossary may still say Export Profile in code/docs.
4. **AuthAndPortal** — `/login`, `/register`, `/auth/google/callback`, `/portal` adopt chrome, tokens, payment marks, and كونفج labeling for export actions; keep Operate layouts task-focused (no cinema chapters).

### Visual & brand system

- Single source of color/type: existing `--mq-*` in global styles; no new token files; no invented hex.
- Dark default when no preference stored; light theme required and tested on every seam.
- Tajawal for Arabic UI; Inter only where Latin/tech strings remain unavoidable (hashes may stay monospace/Latin when shown for verify-download integrity).
- Lucide icons only; redraw any Tabler/Icônes lookups to Lucide spec.
- Fixed brand presence: SiteHeader (and landing bar) always shows official wordmark; optional watermark on Persuade pages only, not on dense Portal forms.
- Payment marks: reuse vendored assets already used on the landing; do not hotlink CDNs; keep trademark disclaimer in third-party notes.

### Copy glossary for Customer UI (public)

| Say (AR UI) | Avoid in Customer UI |
|---|---|
| كونفج | VLESS Reality, بروفايل تقني, Export Profile as primary label |
| ملف كونفج لآيفون | Export Profile (as the only label) |
| باقة / رصيد / شحن | Plan / credit points |
| فودافون كاش / إنستاباي | Generic “payment provider” |
| حمّل التطبيق / اشترك في الباقة | Click here / Get started |

Internal code, API fields, Admin UI, and `GLOSSARY.md` may keep Connection Profile / Export Profile / VLESS as domain terms. Customer-visible strings use كونفج.

### Motion

- Outside `/`: light motion only (150–300ms opacity/transform entrances, hover/press feedback). No Lenis. No multi-viewport pins.
- Always wrap with `prefers-reduced-motion`.
- Pattern sources (≤3 per ticket, re-theme + vendor): Origin UI / shadcn for controls; Magic UI sparingly for shimmer/border accents already used; UI Moments for InkSwitch, StepTrack, HoldToConfirm, TideProgress-style progress already in the repo. Reference-only for Ant/MUI/etc.—port patterns into the existing Next + Tailwind + Radix/shadcn stack; do not add competing component runtimes.

### Delivery sequence (one PR stack preferred)

1. CustomerChrome alignment (SiteHeader/SiteFooter/AuthShell/not-found + shared utilities for payment marks and public copy helpers).
2. PersuadePages (`/packages`, `/download`).
3. GuidesRead.
4. AuthAndPortal.
5. Cleanup of unused legacy landing marketing components only after routes no longer need them; update `PRODUCT.md` approval-gate sentence to record that landing design is approved for customer-site rollout.
6. Metadata/voice pass on public pages; leave Admin metadata alone.

### Non-goals in implementation

- No new Package/Release/Wallet APIs.
- No Admin host redesign.
- No replacement of portal business flows (recharge matching, purchase, entitlement queue).
- No scroll-cinema port to Operate pages.

## Testing Decisions

- Good tests assert Customer-visible behavior (theme attribute, headings, CTAs, payment mark alts, absence of banned jargon on landing-adjacent public pages, RTL overflow, reduced motion usability)—not private CSS class names or GSAP internals.
- Prefer existing seams:
  - Playwright: packages, download, guides-seo-csp, auth, portal, landing suites under the web app e2e folder.
  - Vitest: landing/catalog/download/seo/host-routing/portal-bff as already present.
- Extend assertions where rollout changes contracts: payment mark visibility on packages/download/guides payment article; كونفج strings on iOS/download/portal export UI; ThemeToggle present via shared chrome; dark default without cookie.
- Prior art: landing e2e theme matrix and packages/download reduced-motion cases.

## Out of Scope

- `admin.vpn.muqtaren.com` and all Admin console pages.
- Laravel API / Blade (already retired or unrelated).
- Native Android/Windows app UI.
- Changing Wallet, SMS Bridge, or Package pricing business rules.
- Reintroducing heavy Lenis / long pin scroll cinema on non-landing pages.
- Paid/restricted UI kits and runtime CDNs.
- Inventing testimonials, uptime claims, or unpublished release hashes.

## Further Notes

- Landing on `/` is the approved visual reference (post PRs that shipped cinema, Arabic fill, and lighter motion). This spec is the owner approval to roll that system to the rest of the customer site.
- Domain docs keep Export Profile / Connection Profile; only Customer-facing UI softens to كونفج.
- UI Moments and the listed marketing/component sites are inspiration under MUQTAREN import rules: at most three pattern sources per implementation ticket, re-themed to `--mq-*`, RTL logical CSS, vendored locally, licensed MIT/Apache/ISC free tiers only.
