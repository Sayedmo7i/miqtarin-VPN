# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Existing: Next.js App Router + TypeScript + Tailwind CSS in `apps/web` (ADR 0017). Public site `vpn.muqtaren.com`. Laravel API at `vpn.api.muqtaren.com`. Not greenfield.

## Users

Primary: Egyptian Customer looking for a reliable VPN or ready VLESS config without technical paste/setup friction. Uses Egyptian Arabic, pays in EGP, often on Android phone; may also need Windows or iOS (Export Profile).

Secondary (out of landing scope for this redesign): Admin operators on the isolated admin host.

## Product Purpose

MUQTAREN VPN sells Packages and delivers managed encrypted connectivity for Egypt. Success on the public landing means the visitor understands the one-press connect value, downloads the app and/or starts a Package subscription, with clear local payment paths.

## Positioning

One Account, then either in-app connect (Android/Windows) or Export Profile (iOS). Wallet top-up via Vodafone Cash / InstaPay (SMS Bridge), Packages priced in EGP, VLESS Reality Connection Profiles owned by each Package. Neighbors that only sell raw share links or foreign-currency gateways cannot truthfully claim this Egypt-local loop.

## Operating Context

Visitor lands on `vpn.muqtaren.com/`, compares Packages, downloads Android/Windows builds (or follows iOS Export guidance), registers/logs in, tops up Wallet, purchases a Package, then connects in-app or exports. Live catalog comes from public API packages/releases endpoints.

## Capabilities and Constraints

- Landing surface mode: Persuade (`/`). Dual primary actions confirmed for redesign: **download the app** and **subscribe / buy a Package**.
- Preserve product facts: VLESS Reality, EGP payments (Vodafone Cash / InstaPay), Package fields from API, Export Profile for iOS, SHA-256 on releases when published.
- Visual composition of `/` may be replaced entirely; section order may change. Do not roll the new look to other routes until the landing design is explicitly approved.
- Delivery for this redesign: throwaway multi-variant prototypes first; production implementation in `apps/web` only after a chosen direction is locked.
- Brand house: MUQTAREN Digital Solutions / مُقْتَرِن للحلول الرقمية (`brand: muqtaren`). RTL-first. Lucide icons only. No invented palette hex outside brand DESIGN tokens.

## Brand Commitments

- Wordmark and symbol from official brand assets under `assets/brand/` / `apps/web/public/assets/brand/`.
- Colors: Pine `#0F4C3A`, Emerald `#22C55E`, Gold `#F6C667`, Canvas `#F8FAFC`, Obsidian stack for dark.
- Type: Tajawal (AR), Inter (EN/tech), Space Grotesk only for unit names after the wordmark.
- Voice: evidence over claims; CTAs name the outcome (حمّل التطبيق / اشترك في الباقة). Tagline: Connecting Ideas to Execution / نربط الفكرة بالتنفيذ.

## Evidence on Hand

- Live site: `https://vpn.muqtaren.com/` (hero, tunnel demo, trust strip, before/after, package teasers, download links).
- Public packages and releases APIs (live data; some releases may show unpublished).
- Brand assets: logo horizontal, symbol, favicon (SVG/PNG).
- Docs: `GLOSSARY.md`, `docs/WEBSITE-PLAN.md` (worktree/plan), ADRs 0017–0019.
- Do not fabricate testimonials, uptime claims, or unpublished release hashes.

## Product Principles

1. Dual door on first viewport: download and subscribe are co-primary, not buried secondary links.
2. Prove the mechanism (managed connect / Export Profile) instead of generic VPN hype.
3. Egypt-local economics stay visible: EGP, Vodafone Cash, InstaPay.
4. Approval gate: landing redesign stays isolated until the owner adopts it elsewhere.
5. Brand tokens and RTL accessibility are non-negotiable; library patterns must be re-themed, not dropped in raw.

## Accessibility & Inclusion

WCAG AA contrast for text. Touch targets ≥44px web. Visible `:focus-visible`. `prefers-reduced-motion` on all motion. Egyptian Arabic as primary locale.
