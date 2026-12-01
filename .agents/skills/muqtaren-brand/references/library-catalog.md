# MUQTAREN Reference Library Catalog

Curated sources for building MUQTAREN-branded UI components. Pick **at most 3 per task**. Import rules are in `SKILL.md §6`.

> **Core import rule reminder**: Every imported piece must be re-themed with `--mq-*` variables, Tajawal/Inter, logical RTL properties, a dark Obsidian variant, visible `:focus-visible`, `prefers-reduced-motion`, 44/48px targets, 8px radius, and no heavy shadows or glow. License every import and vendor locally (no CDN).
>
> **Green text when re-theming**: Normal-size green/link text on light surfaces → Pine `#0F4C3A`. Do not map library "success/green" text colors to `#16A34A` or Emerald `#22C55E` for normal text (both fail WCAG AA on white/Canvas). `#16A34A` is large-text / icons only.

---

## Dense admin / ERP interfaces

| Library | URL | License | Use for | Avoid for |
|---|---|---|---|---|
| **Ant Design** | ant.design | MIT | Data-heavy tables, form layouts, date pickers, tree selectors in React admin panels | Blade/PHP projects (requires React); do not add React to a Blade stack |
| **MUI** | mui.com | MIT | Complex dashboards with DataGrid, charts, date pickers in React | Blade projects; MUI's default theme conflicts with `--mq-*` and requires careful re-theming |
| **Mantine** | mantine.dev | MIT | Modular React components, notifications, rich text editors, form hooks | Projects without a React build |
| **Chakra UI** | chakra-ui.com | MIT | Accessible React component primitives with strong RTL support | Heavy feature-rich admin grids; prefer MUI DataGrid for those |

---

## Accessibility and RTL behavior

| Library | URL | License | Use for | Avoid for |
|---|---|---|---|---|
| **Radix UI** | radix-ui.com | MIT | Headless accessible primitives (dialog, popover, dropdown, tooltip) in React — ARIA-correct, RTL-aware | Blade projects; headless only, requires styling |
| **Base UI** (MUI) | base-ui.com | MIT | Unstyled accessible React primitives, successor to MUI Base | Projects needing a full component look out of the box |
| **React Aria** (Adobe) | react-spectrum.adobe.com/react-aria | Apache 2.0 | Most complete ARIA implementation for complex interactive widgets (combobox, datepicker, draggable lists) | Simple projects; API surface is large |

---

## Modern component styling

| Library | URL | License | Use for | Avoid for |
|---|---|---|---|---|
| **shadcn/ui** | ui.shadcn.com | MIT | Copy-paste Radix-based components for React/Next.js — tables, cards, dialogs, forms | Blade projects (copy the HTML structure and CSS, discard React); Pro components are paid — skip them |
| **Origin UI** | originui.com | MIT | Polished inputs, buttons, alerts, toasts — good RTL baseline | Requires re-theming to `--mq-*` |
| **HeroUI** | heroui.com | MIT | Full React component library with dark mode, RTL support | Blade/vanilla projects |
| **Park UI** | park-ui.com | MIT | Ark UI + shadcn aesthetic, design-system-ready | Projects without a component framework |
| **Align UI** | alignui.com | MIT | Clean enterprise component patterns | Confirm license before using Pro tier |
| **Untitled UI** | untitledui.com | ⚠️ **Paid Pro tier** | Figma-only design reference — use free tier patterns only; skip paid components entirely | Shipping Pro components without a valid license |
| **Kibo UI** | kiboui.com | MIT | Registry of shadcn-compatible blocks | Verify individual block licenses |
| **Watermelon UI** | — | MIT | Minimal React Native/mobile components | Web-only projects |

---

## HTML / Tailwind-native kits

| Library | URL | License | Use for | Avoid for |
|---|---|---|---|---|
| **daisyUI** | daisyui.com | MIT | Tailwind CSS component classes for Blade templates — alerts, badges, buttons, cards, modals | Projects not using Tailwind; re-theme all colors to `--mq-*` |
| **Flowbite** | flowbite.com | MIT | Tailwind component blocks, Blade-ready, RTL tested | Pro components (paid) — use free tier only |

---

## Page sections and marketing

| Library | URL | License | Use for | Avoid for |
|---|---|---|---|---|
| **21st.dev** | 21st.dev | MIT (check per component) | Marketing page sections, feature grids, hero compositions | Copy React JSX — port to Blade/CSS; verify individual component licenses |
| **Tailark** | tailark.com | MIT | Tailwind marketing sections, bilingual-friendly | Confirm latest license before use |

---

## Motion

| Library | URL | License | Use for | Avoid for |
|---|---|---|---|---|
| **Magic UI** | magicui.design | MIT | Shimmer effects, skeleton loaders, bento grids, subtle entrance animations | Heavy particle or 3D effects that conflict with MUQTAREN's sharp motion principles |
| **React Bits** | react-bits.dev | MIT | Reusable React animation patterns | Blade projects |
| **Aceternity UI** | ui.aceternity.com | ⚠️ Check per component | Sparingly — scroll-linked effects, spotlight cards for hero sections | Paid/restricted components; heavy GPU effects that conflict with `prefers-reduced-motion` |
| **Uiverse** | uiverse.io | MIT (CSS-only components) | CSS-only micro-interactions, loaders, toggle switches — Blade-safe | JavaScript-dependent components in Blade |

---

## Shadows and buttons

| Library | URL | License | Use for | Avoid for |
|---|---|---|---|---|
| **getcssscan** | getcssscan.com/css-box-shadow-examples | Inspect only | Reference for **subtle** single-layer shadows (< 4px blur, low opacity) | Heavy multi-layer shadows, glow effects — both are prohibited by MUQTAREN brand guidelines |

---

## Icons

| Library | URL | License | Use for | Avoid for |
|---|---|---|---|---|
| **Lucide** | lucide.dev | ISC | **Primary icon library.** 24×24 grid, stroke-width 1.75 — mandatory. | Deviating from these specs |
| **Tabler Icons** | tabler-icons.io | MIT | **Lookup only** — find icon shapes, then redraw as Lucide | Shipping Tabler icons directly (mix prohibited) |
| **Icônes** | icones.js.org | Varies | **Lookup / browse only** — explore icon vocabulary | Using non-Lucide icons directly |
