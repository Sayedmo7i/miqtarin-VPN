---
name: muqtaren-brand
description: "MUQTAREN Design & Visual Identity Layer. Default-on for visual tasks (UI/UX design, layout, components, theming, dark mode, RTL, logo, banner, copy — English/Arabic keywords: UI, UX, design, layout, component, page, CSS, Blade, Flutter widget, theme, dark mode, RTL, logo, banner, copy / واجهة، تصميم، مكوّن، صفحة، ثيم، شعار). No per-project marker required. Also activates via AGENTS.md/.mo7i brand: muqtaren or explicit /muqtaren-brand. Opt-out with brand: none or brand: <other>. Silent on non-visual tasks and opted-out projects. Governs brand identity, color system, typography, layout, motion, logo usage, voice, libraries and assets for MUQTAREN Digital Solutions."
---

# MUQTAREN Brand & Visual Identity

Design and brand authority layer for all **MUQTAREN Digital Solutions / مُقْتَرِن للحلول الرقمية** products.

> **IMPORTANT — Brand House rule**: This is a Branded House. All units share one wordmark, one color palette, and one visual system. Unit names (MUQTAREN Systems, MUQTAREN AI, MUQTAREN Studio, MUQTAREN Digital, MUQTAREN Marketing) always follow the wordmark in Space Grotesk — never get separate logos or palettes.

---

## 1. Activation

**Default-on for visual tasks** in any project when `$mo7i` / `/mo7i` runs a visual/UI task. No MUQTAREN project marker is required.

**Silent when**:
- The task is non-visual (backend, migrations, infra, tests, etc.)
- The project opted out with `brand: none` or `brand: <other-name>` in `AGENTS.md`/`CLAUDE.md` `## Brand` or `.mo7i/project-profile.json`

It activates under any of:

1. **Default-on for visual tasks** — visual/UI task detected (English keywords: UI, UX, design, layout, component, page, CSS, Blade, Flutter widget, theme, dark mode, RTL, logo, banner, copy; Arabic keywords: واجهة، تصميم، مكوّن، صفحة، ثيم، شعار).
2. **AGENTS.md / CLAUDE.md declaration** — `## Brand` section with `brand: muqtaren` (still only applies design outputs on visual work unless explicitly invoked).
3. **Project profile** — `.mo7i/project-profile.json` contains `"brand": "muqtaren"`.
4. **Explicit invocation** — `$muqtaren-brand` or `/muqtaren-brand`.

When activated, read this file, then the reference files in `references/` before making any design decision. Only design-relevant outputs apply (new/changed UI components, theming, dark mode, RTL layouts, logos, brand assets, copy). Do not restyle untouched screens; report mismatches with existing design systems instead.

---

## 2. Identity at a glance

| | |
|---|---|
| **Full name** | MUQTAREN Digital Solutions / مُقْتَرِن للحلول الرقمية |
| **Handle / domain** | @muqtaren · muqtaren.com |
| **Tagline (EN)** | Connecting Ideas to Execution |
| **Tagline (AR)** | نربط الفكرة بالتنفيذ |
| **Positioning** | Technology-and-creativity firm that couples engineering rigor with brand excellence to build integrated digital platforms for ambitious businesses. |

**6 personality pairs** (each bold trait balanced by its restraint):
Bold but not reckless · Technical but not cold · Creative but not random · Professional but not stiff · Ambitious but realistic · Sophisticated but accessible.

**Decision filter**: Does this design decision couple engineering solidity with brand excellence? Does it serve operational clarity? If not, don't ship it.

**Spelling**: The correct Latin spelling is **MUQTAREN**. Never use "MUQTARIN". Legacy technical identifiers (repo names, paths, package IDs, the `/mo7i` command) stay unchanged.

---

## 3. Color system

Full color tables, `--mq-*` token mapping, and contrast matrix → [`references/DESIGN.md`](references/DESIGN.md).

### Quick reference — light theme

| Token | Hex | Role |
|---|---|---|
| `--mq-pine` | `#0F4C3A` | Base / headers / surfaces / primary · **normal-size green text** on Canvas/white |
| `--mq-emerald` | `#22C55E` | Interactive fills / buttons / focus rings / dark-mode beacon accent (not text on light) |
| `--mq-gold` | `#F6C667` | Accents / badges / achievement markers |
| `--mq-canvas` | `#F8FAFC` | Page background (light) |
| `--mq-text` | `#1F2937` | Body text |
| `--mq-emerald-text` | `#16A34A` | Large text (24px+ / 18.66px+ bold) and icons/graphics only — never normal-size text |
| `--mq-dark-surface` | `#081B14` | Dark surfaces (also called Obsidian) · label on Emerald buttons |

### Quick reference — dark theme

| Token | Hex | Role |
|---|---|---|
| `--mq-obsidian` | `#081B14` | Page base (identical to Dark Surface — same color, two names) |
| `--mq-surface` | `#0E261D` | Cards, panels, sidebars |
| `--mq-elevated` | `#133327` | Menus, popovers, dialogs, hover/selected rows |

Beacon accent in dark mode: **Emerald `#22C55E`** (the guide names this `--color-beacon-cyan`; there is no separate blue or cyan in the palette).

---

## 4. Typography

| Language | Typeface | Notes |
|---|---|---|
| Arabic | **Tajawal** | Zero letter-spacing; `font-feature-settings: "liga" 1, "calt" 1` |
| English | **Inter** | Geometric, high legibility, enterprise interfaces |
| Unit names only | **Space Grotesk** | Strictly for unit names after the wordmark; nowhere else |

---

## 5. Non-negotiables (every surface)

1. **RTL first.** Use logical CSS properties (`margin-inline-start`, `padding-inline-end`, `inset-inline-start`). Flutter: `EdgeInsetsDirectional`. Never write separate `left`/`right` rules.
2. **Never invent a hex.** Look it up in `references/DESIGN.md`. If it's not there, stop and ask.
3. **No token files.** `DESIGN.md` + CSS variables (`--mq-*`) are the single source of truth. Never create `design-tokens.json` or `tokens.json`.
4. **Contrast.** White on Pine ✓. `#1F2937` on Canvas ✓. **Normal-size green text on Canvas/white = Pine `#0F4C3A`** (not `#16A34A`). `#16A34A` only for large text (24px+ / 18.66px+ bold) and icons/graphics. Never small white text on Emerald (2.28:1 FAIL). Emerald button label = Obsidian `#081B14`. See matrix in `references/DESIGN.md`.
5. **8pt spacing.** All spacing multiples of 8px. Controls: 44px min height (web), 48px (mobile). Border-radius: 8px. Grid: 64px architectural / 16px sub-grid.
6. **Icons.** Lucide, 24×24 grid, `stroke-width: 1.75`. Do not mix families. Use Tabler/Icônes for lookup only — redraw to Lucide spec before shipping.
7. **Motion.** Sharp, fast, no bounce. `prefers-reduced-motion` always wraps animations. Beacon-beam reveal only for splash/intro screens.
8. **Logo.** Never skew, distort, add gradients, heavy shadows, or neon glow. Never edit or redraw. See [`references/logo-usage.md`](references/logo-usage.md).
9. **Copy.** Voice: direct, evidence over claims ("never the best"), clear CTA. See [`references/voice.md`](references/voice.md).
10. **Dark variant required.** Every new component needs both light and dark states.
11. **Accessibility.** Visible `:focus-visible` using Emerald outline. Wrap motion in `prefers-reduced-motion`.
12. **Image fallback.** Dynamic media must keep `/assets/img/default_full_logo.png` or `/assets/brand/icon.svg` as fallback.

---

## 6. Reference libraries

Full catalog with use-for / avoid-for → [`references/library-catalog.md`](references/library-catalog.md).

Pick at most 3 per task. Import rules:
- Match the target stack. Blade/Livewire/vanilla JS: port React components to HTML/CSS/vanilla JS — **never add React to a Blade project**.
- Re-theme every import: replace all hardcoded colors with `--mq-*`, apply Tajawal/Inter, add logical RTL properties, add dark variant (Obsidian/Emerald), add `:focus-visible`, wrap in `prefers-reduced-motion`, enforce 44/48px targets and 8px radius.
- **Vendor locally.** No runtime CDN, no hotlinking. npm only if the project already has a JS build.
- Check each source's license; skip paid/restricted components. Record library + URL + license in the PR and in `THIRD_PARTY.md`.
- Import the smallest unit that solves the task.

---

## 7. Assets

Downloaded brand files → [`skills/muqtaren-brand/assets/`](assets/).
Manifest and pending list → [`references/assets-manifest.md`](references/assets-manifest.md).

Fallback chain: `muqtaren-symbol.svg` → `favicon.svg` → `/assets/brand/icon.svg`.

---

## 8. Pre-merge brand checklist

- [ ] No invented hex values (every color traced to `references/DESIGN.md`)
- [ ] `--mq-*` variables used (no raw hex in components)
- [ ] Normal-size green text on Canvas/white uses Pine `#0F4C3A` (not `#16A34A`)
- [ ] `#16A34A` only on large text (24px+ / 18.66px+ bold) or icons/graphics
- [ ] RTL logical properties only (no `margin-left`, `padding-right` etc.)
- [ ] Dark mode variant present and tested
- [ ] Focus ring visible at `:focus-visible` using Emerald
- [ ] `prefers-reduced-motion` guard on every animation
- [ ] Controls ≥44px height (web) / ≥48px (mobile)
- [ ] Border-radius 8px
- [ ] Icons: Lucide only, 24×24, stroke-width 1.75
- [ ] No logo edits, gradients, skew, heavy shadow, or neon glow
- [ ] No `design-tokens.json` or `tokens.json` created
- [ ] Copy: direct, evidence-based, clear CTA
- [ ] Library import: licensed, vendored locally, stack-matched, re-themed
- [ ] Asset fallback present for dynamic media

---

## 9. Reference index

| File | Contents |
|---|---|
| [`references/DESIGN.md`](references/DESIGN.md) | Full color system, `--mq-*` token table, WCAG matrix, type scale, layout grid, motion tokens, component defaults |
| [`references/voice.md`](references/voice.md) | Positioning, say-this/not-this pairs (AR + EN), CTA patterns |
| [`references/logo-usage.md`](references/logo-usage.md) | Logo variants, clear space rule, min sizes, prohibited uses |
| [`references/library-catalog.md`](references/library-catalog.md) | Curated reference libraries with use-for / avoid-for |
| [`references/assets-manifest.md`](references/assets-manifest.md) | Downloaded assets with source URLs, store mapping, pending list |
