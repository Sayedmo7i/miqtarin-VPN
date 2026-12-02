# Third-party components

## Tajawal (Google Fonts)

- **Use:** Arabic UI typeface for the App Host Admin Blade panel (`apps/api/public/fonts/tajawal`, `apps/api/public/css/admin.css`).
- **Source:** [google/fonts — ofl/tajawal](https://github.com/google/fonts/tree/main/ofl/tajawal)
- **License:** [SIL Open Font License 1.1](https://scripts.sil.org/OFL)
- **Notes:** Vendored locally (no runtime CDN).

## Inter (Google Fonts / rsms)

- **Use:** Latin, technical identifier, and tabular numeric typeface for the App Host Admin Blade panel (`apps/api/public/fonts/inter`, `apps/api/public/css/admin.css`).
- **Source:** [rsms/inter](https://github.com/rsms/inter)
- **License:** [SIL Open Font License 1.1](https://scripts.sil.org/OFL)
- **Notes:** Vendored locally as WOFF2 subsets (`inter-latin.woff2`, `inter-latin-ext.woff2`, no runtime CDN).

## Lucide Icons

- **Use:** 24×24 stroke-width 1.75px UI iconography in the App Host Admin Blade panel (`apps/api/resources/views/components/admin/icon.blade.php`).
- **Source:** [lucide-icons/lucide](https://github.com/lucide-icons/lucide)
- **License:** [ISC License](https://github.com/lucide-icons/lucide/blob/main/LICENSE)
- **Notes:** Vendored inline SVG paths (no runtime CDN).

## flutter_sing_box

- **Use:** In-app VPN tunnel on Android (VpnService) and Windows (system service / TUN or system proxy).
- **Package:** [flutter_sing_box](https://pub.dev/packages/flutter_sing_box) (pinned in `apps/mobile/pubspec.yaml`).
- **License:** [GPL-3.0](https://www.gnu.org/licenses/gpl-3.0.html).
- **Obligations:** Distribute source or offer corresponding source for this dependency and any combined work per GPL-3.0 when shipping binaries. Keep this notice with distributions.

## shadcn/ui, Origin UI, and Magic UI (Pattern & Component Adaptations)

- **Use:** Layout, card, search input, filter tab, and cursor surface patterns adapted into vanilla Blade, CSS, and JS in `apps/api` (`apps/api/public/css/admin.css`, `apps/api/public/css/welcome.css`, `apps/api/public/css/smooth-cursor.css`, `apps/api/public/js/smooth-cursor.js`), plus `apps/web/components/ui/*`.
- **Source:** [shadcn-ui/ui](https://github.com/shadcn-ui/ui), [origin-space/originui](https://github.com/origin-space/originui), [magicuidesign/magicui](https://github.com/magicuidesign/magicui).
- **License:** [MIT License](https://opensource.org/license/mit).
- **Notes:** Aligned to MUQTAREN design tokens (`--mq-*`); no third-party runtime CDN dependencies.

## Radix UI (`@radix-ui/*`)

- **Use:** Accessible RTL-aware headless UI primitives (`DirectionProvider`, `Dialog`, `Tabs`, `Separator`, `Label`, `Slot`) in `apps/web`.
- **Source:** [radix-ui/primitives](https://github.com/radix-ui/primitives).
- **License:** [MIT License](https://opensource.org/license/mit).

## Lucide React (`lucide-react`)

- **Use:** Production UI iconography (`24×24`, `stroke-width: 1.75`) in `apps/web`.
- **Source:** [lucide-icons/lucide](https://github.com/lucide-icons/lucide).
- **License:** [ISC License](https://github.com/lucide-icons/lucide/blob/main/LICENSE).

## Framer Motion (`framer-motion`)

- **Use:** GPU-safe (`opacity`/`transform` only) kinetic motion primitives and `<MotionConfig reducedMotion="user">` in `apps/web/components/motion/*`.
- **Source:** [motiondivision/motion](https://github.com/motiondivision/motion).
- **License:** [MIT License](https://opensource.org/license/mit).

## UI Moments (Pattern Adaptations)

- **Use:** Accessible micro-interaction patterns adapted for `InkSwitch` and `LeafTabs` in `apps/web/components/motion/*`, plus the `/packages` `OdometerStepper` and `PlanPicker` in `apps/web/components/packages/*`.
- **Source:** [guanmo-ai/ui-moments](https://github.com/guanmo-ai/ui-moments).
- **License:** [MIT License](https://opensource.org/license/mit).
- **Notes:** Re-themed locally to `--mq-*` CSS variables with RTL logical CSS and `prefers-reduced-motion` support.

## Tailark (pricing structure)

- **Use:** Pricing grid and comparison table structure on `/packages` (`apps/web/components/packages/*`).
- **Source:** [tailark.com](https://tailark.com/).
- **License:** [MIT License](https://opensource.org/license/mit).
- **Notes:** Structure only. Re-themed to `--mq-*`, RTL logical properties, no runtime CDN.

## Aceternity UI Moving Border (free pattern)

- **Use:** Featured package card edge on `/packages` (`apps/web/components/packages/moving-border.tsx`).
- **Source:** [ui.aceternity.com Moving Border](https://ui.aceternity.com/components/moving-border).
- **License:** Free component, local adaptation. No paid Pro component is shipped.
- **Notes:** One card. The ring uses `transform`. `prefers-reduced-motion` replaces it with a static emerald border. Colors are `--mq-emerald` and `--mq-gold`.

## Magic UI NumberTicker

- **Use:** EGP and GB transitions on `/packages` when the recommended package changes (`apps/web/components/packages/number-ticker.tsx`).
- **Source:** [magicui.design Number Ticker](https://magicui.design/docs/components/number-ticker).
- **License:** [MIT License](https://opensource.org/license/mit).
- **Notes:** Local adaptation. `prefers-reduced-motion` snaps to the value. No runtime CDN.

## node-qrcode (`qrcode`)

- **Use:** Local SVG/DataURL QR code generation for Android APK download handoff and Export Profile provisioning in `apps/web`.
- **Source:** [soldair/node-qrcode](https://github.com/soldair/node-qrcode).
- **License:** [MIT License](https://opensource.org/license/mit).

## TanStack Table (`@tanstack/react-table`)

- **Use:** Headless sorting, filtering, and pagination data grid primitives for `admin.vpn.muqtaren.com` in `apps/web`.
- **Source:** [TanStack/table](https://github.com/TanStack/table).
- **License:** [MIT License](https://opensource.org/license/mit).

## Playwright (`@playwright/test`)

- **Use:** Automated Chromium browser E2E, RTL layout, and Light/Dark visual regression verification in `apps/web` (devDependency only).
- **Source:** [microsoft/playwright](https://github.com/microsoft/playwright).
- **License:** [Apache-2.0 License](https://www.apache.org/licenses/LICENSE-2.0).