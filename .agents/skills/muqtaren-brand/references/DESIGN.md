# MUQTAREN Design System Reference

Single source of truth for all colors, typography, spacing, motion, and component defaults across MUQTAREN Digital Solutions products.

> **Prohibition**: Never create `design-tokens.json` or `tokens.json`. This file plus CSS `--mq-*` variables are the only token source.

> **Hex rule**: Never invent a hex. Every value here is traced to the official brand guide (app.vendoratravel.com/css/style.css) or muqtaren.com CSS. If a value is not in this file, stop and ask.

---

## 1. Color palette — light theme

| Token | Variable | Hex | Role |
|---|---|---|---|
| Pine | `--mq-pine` | `#0F4C3A` | Base / headers / nav / primary CTA background / print headers |
| Emerald | `--mq-emerald` | `#22C55E` | Interactive elements · buttons · links · focus rings · data highlights · progress · tags |
| Gold | `--mq-gold` | `#F6C667` | Accent stripes · badges · achievement markers · timeline stops |
| Canvas | `--mq-canvas` | `#F8FAFC` | Page background (light) · card background · input fill |
| Text | `--mq-text` | `#1F2937` | Body text · labels · table data |
| Green text (normal) | `--mq-pine` | `#0F4C3A` | **Normal-size** green text on Canvas/white (links, labels, body accents) — use Pine, not `#16A34A` |
| Restricted green | `--mq-emerald-text` | `#16A34A` | **Large text only** (24px+, or 18.66px+ bold) and **icons/graphics** (non-text contrast ≥ 3:1). Never normal-size text on light surfaces |
| Dark Surface / Obsidian | `--mq-dark-surface` | `#081B14` | *(same as `--mq-obsidian`)* Dark card surfaces in light UI; Obsidian layer in dark UI |

> **Note on legacy wording and naming in the guide**: The guide contains legacy prose mentioning "blue and sky gradients" and uses the CSS variable name `--color-beacon-cyan` for the dark-mode accent role. These are legacy wording only; the green palette is canonical. There is no blue or separate cyan color anywhere in the palette. In this skill, this color is strictly designated as **beacon accent (Emerald `#22C55E`)**.

---

## 2. Color palette — dark theme (Obsidian stack)

| Token | Variable | Hex | Role |
|---|---|---|---|
| Obsidian (page base) | `--mq-obsidian` | `#081B14` | Page background in dark mode. Same color as the guide's "Dark Surface" — documented once, two names. |
| Surface | `--mq-surface` | `#0E261D` | Cards, panels, sidebars, table rows |
| Elevated | `--mq-elevated` | `#133327` | Menus, popovers, dialogs, hover / selected rows |
| Beacon accent | `--mq-emerald` | `#22C55E` | Interactive / focus rings / data highlights in dark mode |
| Gold accent | `--mq-gold` | `#F6C667` | Same gold, unchanged in dark mode |
| Primary text | `--mq-canvas` | `#F8FAFC` | Body text in dark mode (canvas color as text) |
| Secondary text | `--mq-steel` | `#8FA89E` | Supporting text, captions, metadata |
| Muted text | `--mq-muted` | `#5D796F` | Disabled states, placeholder text |

**Elevation rule**: Express depth with the lighter layer plus a `1px border` using the layer above it at ~20% opacity. Never use heavy box-shadow or neon glow.

**Additional dark palette values** (available for borders, code blocks, structural uses):

| Variable | Hex | From guide |
|---|---|---|
| `--mq-graphite` | `#0F2D22` | `--color-graphite` |
| `--mq-slate` | `#164233` | `--color-slate` |

---

## 3. WCAG contrast matrix

Computed using the WCAG 2.1 relative luminance formula. AA = 4.5:1 (normal text), 3:1 (large text ≥ 18px bold or ≥ 24px regular).

### Light theme

| Foreground | Background | Ratio | AA normal (4.5:1) | AA large (3:1) | Non-text UI (3:1) |
|---|---|---|---|---|---|
| White `#FFFFFF` | Pine `#0F4C3A` | **9.93:1** | ✅ | ✅ | ✅ |
| Pine `#0F4C3A` | Canvas `#F8FAFC` | **9.49:1** | ✅ | ✅ | ✅ |
| Pine `#0F4C3A` | White `#FFFFFF` | **9.93:1** | ✅ | ✅ | ✅ |
| Text `#1F2937` | Canvas `#F8FAFC` | **14.03:1** | ✅ | ✅ | ✅ |
| Text `#1F2937` | White `#FFFFFF` | **14.68:1** | ✅ | ✅ | ✅ |
| Gold `#F6C667` | Pine `#0F4C3A` | **6.24:1** | ✅ | ✅ | ✅ |
| Text `#1F2937` | Emerald `#22C55E` | **6.44:1** | ✅ | ✅ | ✅ |
| Obsidian `#081B14` | Emerald `#22C55E` | **7.83:1** | ✅ | ✅ | ✅ |
| ⚠️ Emerald `#22C55E` | Canvas `#F8FAFC` | **2.18:1** | ❌ FAIL | ❌ FAIL | ❌ FAIL |
| ⚠️ Emerald `#22C55E` | White `#FFFFFF` | **2.28:1** | ❌ FAIL | ❌ FAIL | ❌ FAIL |
| White `#FFFFFF` | Emerald `#22C55E` | **2.28:1** | ❌ FAIL | ❌ FAIL | ❌ FAIL |
| ⚠️ `#16A34A` | Canvas `#F8FAFC` | **3.15:1** | ❌ FAIL | ✅ large | ✅ |
| ⚠️ `#16A34A` | White `#FFFFFF` | **3.30:1** | ❌ FAIL | ✅ large | ✅ |

> **Green text on light surfaces (owner-approved)**:
> 1. **Normal-size green text** on Canvas `#F8FAFC` or white uses **Pine `#0F4C3A`** (9.49:1 / 9.93:1 — WCAG AA/AAA).
> 2. **`#16A34A`** is allowed **only** for large text (24px+, or 18.66px+ bold) and for icons/graphics (non-text ≥ 3:1). Never for normal-size text on light surfaces.
> 3. **Emerald `#22C55E`** stays interactive fills / dark-mode beacon accent; button label = Obsidian `#081B14` on Emerald (7.83:1 AA). Never small white text on Emerald (2.28:1 FAIL). Never use Emerald as text on Canvas/white (fails even large-text AA).
> 4. No new colors or hex values.
>
> **Guide CSS note**: The brand guide's own CSS uses `#16A34A` for emerald-colored text on light backgrounds. We deliberately restrict that usage for accessibility (it fails WCAG AA for normal text at ~3.3:1).
>
> **Button text on Emerald**: The guide's CSS defines `.btn-primary { background: var(--color-secondary); color: #081B14; }` where `--color-secondary` is Emerald `#22C55E`. Obsidian on Emerald = **7.83:1** (AA). Text `#1F2937` on Emerald = **6.44:1** (AA).

### Dark theme — all three layers pass AA/AAA

| Foreground | Background | Ratio | AA | AAA |
|---|---|---|---|---|
| Canvas `#F8FAFC` | Obsidian `#081B14` | **17.05:1** | ✅ | ✅ |
| Emerald `#22C55E` | Obsidian `#081B14` | **7.83:1** | ✅ | ✅ |
| Gold `#F6C667` | Obsidian `#081B14` | **11.21:1** | ✅ | ✅ |
| White | Obsidian `#081B14` | **17.84:1** | ✅ | ✅ |
| Steel `#8FA89E` | Obsidian `#081B14` | **7.02:1** | ✅ | ✅ |
| Canvas `#F8FAFC` | Surface `#0E261D` | **15.28:1** | ✅ | ✅ |
| Emerald `#22C55E` | Surface `#0E261D` | **7.02:1** | ✅ | ✅ |
| Gold `#F6C667` | Surface `#0E261D` | **10.04:1** | ✅ | ✅ |
| Steel `#8FA89E` | Surface `#0E261D` | **6.29:1** | ✅ | ✅ |
| Canvas `#F8FAFC` | Elevated `#133327` | **13.11:1** | ✅ | ✅ |
| Emerald `#22C55E` | Elevated `#133327` | **6.02:1** | ✅ | ✅ |
| Gold `#F6C667` | Elevated `#133327` | **8.62:1** | ✅ | ✅ |
| Steel `#8FA89E` | Elevated `#133327` | **5.40:1** | ✅ | ✅ |

> **All dark-theme foreground/background pairs pass WCAG AA.** No failing pair in dark mode.

---

## 4. CSS custom properties — full `--mq-*` map

```css
/* === MUQTAREN Design Tokens (CSS variables only — no token JSON files) === */
:root {
  /* Light theme palette */
  --mq-pine:          #0F4C3A;
  --mq-emerald:       #22C55E;
  --mq-gold:          #F6C667;
  --mq-canvas:        #F8FAFC;
  --mq-text:          #1F2937;
  --mq-text-muted:    #4B5563;
  --mq-emerald-text:  #16A34A;  /* large text (24px+ / 18.66px+ bold) + icons/graphics only; normal green text = --mq-pine */
  --mq-dark-surface:  #081B14;  /* alias: Obsidian */

  /* Dark theme layers */
  --mq-obsidian:      #081B14;  /* page base; same as --mq-dark-surface */
  --mq-surface:       #0E261D;  /* cards, panels, sidebars */
  --mq-elevated:      #133327;  /* menus, popovers, dialogs, hover rows */

  /* Dark theme text & accent */
  --mq-steel:         #8FA89E;  /* secondary text in dark mode */
  --mq-muted:         #5D796F;  /* disabled / placeholder */

  /* Structural dark palette */
  --mq-graphite:      #0F2D22;
  --mq-slate:         #164233;

  /* Semantic (reference these in components, not raw colors) */
  --mq-bg:            var(--mq-canvas);
  --mq-fg:            var(--mq-text);
  --mq-primary:       var(--mq-pine);
  --mq-interactive:   var(--mq-emerald);
  --mq-accent:        var(--mq-gold);
  --mq-focus:         var(--mq-emerald);   /* focus-visible outline color */
  --mq-radius:        8px;
  --mq-radius-lg:     12px;
}

[data-theme="dark"],
.dark {
  --mq-bg:            var(--mq-obsidian);
  --mq-fg:            var(--mq-canvas);
  --mq-primary:       var(--mq-elevated);  /* elevated surface as primary in dark */
  --mq-interactive:   var(--mq-emerald);   /* unchanged */
  --mq-accent:        var(--mq-gold);      /* unchanged */
}
```

> **Store alias note**: The existing muqtarin-store CSS uses `--mq-pine`, `--mq-emerald`, `--mq-gold` as well as bare aliases `--pine`, `--emerald`, `--gold`. Both sets refer to the same values. When targeting the store, honor existing aliases; in new code prefer `--mq-*`.

---

## 5. Typography

### Type families

| Language | Font | Use |
|---|---|---|
| Arabic | **Tajawal** | All Arabic text, body, headings, UI labels |
| English | **Inter** | All English text, body, headings, UI labels |
| Unit names | **Space Grotesk** | Only for unit names following the MUQTAREN wordmark; nowhere else |

### Arabic rules
- `letter-spacing: 0` always (zero tracking on Arabic — no exceptions)
- `font-feature-settings: "liga" 1, "calt" 1`
- `line-height: 1.6–1.8` for body; `1.2–1.4` for headlines
- `font-display: swap`

### Type scale (8pt rhythm)

| Step | Size | Line height | Use |
|---|---|---|---|
| `--mq-text-xs` | 12px | 1.4 | Captions, metadata, badges |
| `--mq-text-sm` | 14px | 1.5 | Table cells, secondary labels |
| `--mq-text-base` | 16px | 1.6 | Body copy |
| `--mq-text-lg` | 18px | 1.5 | Lead paragraphs |
| `--mq-text-xl` | 20px | 1.4 | Card headings |
| `--mq-text-2xl` | 24px | 1.3 | Section headings |
| `--mq-text-3xl` | 30px | 1.2 | Page headings |
| `--mq-text-4xl` | 36px | 1.15 | Display / hero |

---

## 6. Layout & spacing

| Property | Value |
|---|---|
| Spacing unit | 8px (8pt grid) |
| Architectural grid | 64px column, 16px sub-grid gutter |
| Container max-width | 1280px (content), 1536px (full-bleed) |
| Border-radius (default) | `--mq-radius: 8px` |
| Border-radius (large) | `--mq-radius-lg: 12px` |
| Control height (web) | 44px min / 48px preferred |
| Control height (mobile) | 48px min tap target |
| RTL approach | Logical CSS properties only (`inline-start`, `inline-end`, `block-start`, `block-end`) |

---

## 7. Motion

| Property | Value |
|---|---|
| Default duration | 150–200ms |
| Default easing | `cubic-bezier(0.16, 1, 0.3, 1)` (sharp ease-out) |
| Bounce | **Prohibited** |
| Beacon-beam reveal | **Only** for splash screens and presentation intros |
| Transition properties | opacity, transform — not width/height |
| Reduced-motion | Always wrap in `@media (prefers-reduced-motion: reduce)` |

```css
/* Required reduced-motion guard */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 8. Component defaults

| Component | Min height | Radius | Focus ring |
|---|---|---|---|
| Button (web) | 44px | 8px | 2px Emerald outline, 3px offset |
| Button (mobile) | 48px | 8px | — |
| Input | 44px | 8px | 2px Emerald outline, 3px offset |
| Dialog / Modal | — | 12px | — |
| Card | — | 8px | — |
| Badge / Chip | 24px | 999px (pill) | — |
| Status chip (dashboard) | 20px | 999px | — |

**Dark-mode elevation borders**: every dark surface gets a `1px solid` border at the layer above it, opacity 15–20%. Example: a card on Obsidian (`#081B14`) gets `border: 1px solid rgba(34, 197, 94, 0.12)` (Emerald at ~12%) or `1px solid rgba(248,250,252,0.08)` (Canvas at 8%). Never `box-shadow` with spread > 0.

---

## 9. Icon system

| Property | Value |
|---|---|
| Library | **Lucide** (primary, mandatory) |
| Grid | 24×24px |
| Stroke width | 1.75px |
| Lookup sources | Tabler, Icônes (look up only — redraw to Lucide spec before shipping) |
| Multi-family mixing | **Prohibited** |
| Color | Inherits `currentColor` |

---

## 10. Social & applications dimensions

| Format | Dimensions | Use |
|---|---|---|
| Square | 1:1 (1080×1080px) | Feed posts |
| Portrait | 4:5 (1080×1350px) | Instagram feed vertical |
| Stories / Reels | 9:16 (1080×1920px) | Stories, TikTok, Reels |
| OG image | 1200×630px | Open Graph / Twitter card |

---

## 11. Conflicts & open flags

| Flag | Detail |
|---|---|
| Body text `#334155` | Old muqtarin-ui skill uses `#334155` as body text. Canonical is `#1F2937`. Flag any file still using `#334155`. |
| Obsidian name | The guide calls `#081B14` both "Dark Surface" and "Obsidian". This document unifies them under `--mq-obsidian` / `--mq-dark-surface`. |
| Photography section | The guide's photography section shows only visual mood boards with no real photo direction. No photo rules are defined here. |
| `#16A34A` contrast | Guide CSS uses `#16A34A` for emerald text on light backgrounds (3.30:1 on white / 3.15:1 on Canvas — fails AA for normal text). **Canonical rule**: normal green text = Pine `#0F4C3A`; `#16A34A` only for large text and icons/graphics. |
