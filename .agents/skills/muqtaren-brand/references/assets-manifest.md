# MUQTAREN Brand Assets Manifest

Tracks all brand asset files in `skills/muqtaren-brand/assets/`. Source URLs, store path mapping, and pending items.

> **Re-sync instructions**: When the owner publishes new files at `muqtaren.com/assets/`, re-run:
> ```bash
> cd skills/muqtaren-brand/assets
> curl -sO https://muqtaren.com/assets/logo/<filename>
> ```
> Then update this manifest (file, date, bytes, notes).

---

## Downloaded assets (all verified live — HTTP 200)

| File | Source URL | Bytes | Purpose | Store equivalent (`assets/brand/`) |
|---|---|---|---|---|
| `muqtaren-symbol.svg` | `https://muqtaren.com/assets/logo/muqtaren-symbol.svg` | 1,109 | Color symbol mark — light backgrounds | `icon.svg` |
| `muqtaren-symbol-white.svg` | `https://muqtaren.com/assets/logo/muqtaren-symbol-white.svg` | 1,106 | White symbol mark — dark/Pine backgrounds | `logo-dark.svg` (symbol portion) |
| `logo-horizontal.png` | `https://muqtaren.com/assets/logo/logo-horizontal.png` | 11,646 | Full horizontal lockup — light backgrounds | `logo.svg` *(format differs — PNG vs SVG)* |
| `og-muqtaren.png` | `https://muqtaren.com/assets/images/og-muqtaren.png` | 593,707 | Open Graph card 1200×630 | — |
| `favicon.svg` | `https://muqtaren.com/assets/logo/favicon.svg` | 1,210 | Browser favicon / PWA icon | `icon.svg` (alternative) |
| `favicon.png` | `https://muqtaren.com/assets/logo/favicon.png` | 4,794 | PNG favicon 192×192, Apple touch icon | `icon.svg` (alternative) |

Download date: 2026-11-30.

---

## Pending — not yet published by owner

| Needed file | Expected URL | Store path | Notes |
|---|---|---|---|
| Horizontal logo — dark/reversed | `/assets/logo/logo-horizontal-dark.png` | `logo-dark.svg` | Dark header / Pine/Obsidian backgrounds. **Pending.** |
| White full wordmark (horizontal) | `/assets/logo/logo-horizontal-white.png` | — | For use on Pine or Obsidian. **Pending.** |
| Monochrome logo (1-color) | `/assets/logo/logo-mono.svg` | — | Grayscale / embossing / embroidery. **Pending.** |
| App icon (1024×1024) | `/assets/logo/app-icon.png` | — | iOS/Android app store icon. **Pending.** |

> When a pending asset is required by a task, insert the fallback and add a TODO comment: `<!-- TODO: replace with /assets/logo/<file> when published -->`.

---

## Store path mapping

The existing muqtarin-store (`Sayedmo7i/miqtarin-store`) uses these paths under `backend/public/assets/brand/`:

| Store path | Maps to downloaded file | Status |
|---|---|---|
| `logo.svg` | `logo-horizontal.png` *(format mismatch — PNG only available)* | ⚠️ SVG version pending |
| `logo-dark.svg` | `muqtaren-symbol-white.svg` *(symbol only, not full lockup)* | ⚠️ Full dark horizontal pending |
| `icon.svg` | `muqtaren-symbol.svg` or `favicon.svg` | ✅ Available |

---

## Fallback chain

```
muqtaren-symbol.svg
  → favicon.svg
  → /assets/brand/icon.svg      (store-compatible path)
  → /assets/img/default_full_logo.png
```

---

## Other brand assets in the guide (not downloaded — hosted only on guide site)

The following appear on `app.vendoratravel.com` and are referenced in context. They should NOT be hotlinked; download if needed:
- Guideline board images (strategy, architecture, services, presence sections)
- Stationery mockups (business cards, notebooks, polo shirts)

> These are guide-only reference visuals. Do not ship them into product UIs.
