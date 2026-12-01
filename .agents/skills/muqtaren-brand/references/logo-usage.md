# MUQTAREN Logo Usage

Rules for all logo variants, clear space, sizing, and prohibited uses. **Never edit or redraw the logo.**

---

## 1. Logo variants

| Variant | File | Background | Use |
|---|---|---|---|
| Symbol (color) | `muqtaren-symbol.svg` | Light / Canvas | Standard digital default |
| Symbol (white) | `muqtaren-symbol-white.svg` | Pine / dark backgrounds | Reversed on dark |
| Horizontal lockup | `logo-horizontal.png` | Light / Canvas | Headers, presentations, stationery |
| Favicon (SVG) | `favicon.svg` | Any | Browser tab, PWA |
| Favicon (PNG 192px) | `favicon.png` | Any | Apple touch icon, app launcher |
| OG image | `og-muqtaren.png` | — | Open Graph / Twitter card (1200×630) |

All files are in `skills/muqtaren-brand/assets/`. See [`assets-manifest.md`](assets-manifest.md) for source URLs.

### Pending — not yet published by owner

| Variant | Expected path | Store equivalent |
|---|---|---|
| Logo horizontal (dark / reversed) | `/assets/logo/logo-horizontal-dark.png` | `logo-dark.svg` in store `assets/brand/` |
| Monochrome / 1-color version | `/assets/logo/logo-mono.svg` | — |
| White wordmark (full horizontal) | `/assets/logo/logo-horizontal-white.png` | — |
| App icon (1024×1024 PNG) | `/assets/logo/app-icon.png` | — |

Do not draw, generate, or edit any logo variant. When a pending asset is needed, insert the fallback and log a TODO comment.

---

## 2. Clear space

The minimum clear space around the logo on all sides equals **X**, where X is the height of the symbol ring/circle in the lockup. No text, icons, borders, or graphic elements may enter this zone.

---

## 3. Minimum sizes

| Medium | Minimum |
|---|---|
| Digital | 24px wide |
| Print | 16mm wide |

Below these sizes, use `favicon.svg` or `favicon.png` only.

---

## 4. Approved placement combinations

| Logo variant | Approved backgrounds |
|---|---|
| Symbol (color) or Horizontal | Canvas `#F8FAFC` · White `#FFFFFF` |
| Symbol (white) or Horizontal (white) | Pine `#0F4C3A` · Obsidian `#081B14` · Surface `#0E261D` |
| Symbol (color) on Emerald | Approved only for specific campaign use — confirm with owner first |

---

## 5. Prohibited uses

> Source: brand guide, section 25 — quoted verbatim.

- Do not slant, skew, or distort proportions.
- Do not apply unapproved gradient fills.
- Do not add heavy drop-shadows or neon glow.
- Do not change logo colors outside the approved variants.
- Do not place the logo on a background with insufficient contrast.
- Do not add effects (blur, bevel, emboss, outline stroke) to the logo.
- Do not rearrange, crop, or animate logo elements independently.
- Do not use the MUQTAREN logo for a business unit as if it were a separate brand mark.
- **Never generate, redraw, or AI-generate a logo.** Image generation tools are for content placeholders only, not logos.

---

## 6. Fallback chain (dynamic media)

When a logo file is unavailable at runtime, use this fallback order:

```
muqtaren-symbol.svg
  → favicon.svg
  → /assets/brand/icon.svg  (store-compatible path)
  → /assets/img/default_full_logo.png
```

---

## 7. Brand House — unit names

Unit names (MUQTAREN Systems, MUQTAREN AI, MUQTAREN Studio, etc.) are always:
- Set in Space Grotesk
- Placed after the main wordmark or symbol
- Never given their own logos, colors, or separate brand identity
