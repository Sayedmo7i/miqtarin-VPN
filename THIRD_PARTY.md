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

## GSAP + ScrollTrigger (`gsap`)

- **Use:** Scroll-pinned cinema chapters on the public landing (`apps/web/components/landing/scroll-cinema/*`).
- **Source:** [greensock/GSAP](https://github.com/greensock/GSAP) via npm `gsap`.
- **License:** [Standard GreenSock License](https://gsap.com/community/standard-license/) for the free core + ScrollTrigger used here (no Club plugins).

## Lenis (`lenis`)

- **Use:** Smooth wheel scrolling paired with ScrollTrigger on the public landing.
- **Source:** [darkroomengineering/lenis](https://github.com/darkroomengineering/lenis).
- **License:** [MIT License](https://github.com/darkroomengineering/lenis/blob/main/LICENSE).

## UI Moments (Pattern Adaptations)

- **Use:** Accessible micro-interaction patterns adapted for `InkSwitch`, `LeafTabs`, `HoldToConfirm` (`Hold to Confirm`), `StepTrack` (`Step Track`), and `TideProgress` (`Tide Progress`) in `apps/web/components/motion/*`, the download ring and copy button in `apps/web/components/download/*`, and the `/packages` `OdometerStepper` and `PlanPicker` in `apps/web/components/packages/*`.
- **Source:** [guanmo-ai/ui-moments](https://github.com/guanmo-ai/ui-moments).
- **License:** [MIT License](https://opensource.org/license/mit).
- **Notes:** Re-themed locally to `--mq-*` CSS variables with RTL logical CSS, GPU-only `opacity`/`transform` motion (`scaleX` + `origin-left rtl:origin-right`), and `prefers-reduced-motion` support.

## Payment method marks (فودافون كاش · إنستاباي)

- **Use:** Payment method strip on the public landing (`apps/web/public/assets/payments/vodafone-cash.svg`, `apps/web/public/assets/payments/instapay.svg`).
- **Source:** Drawn for MUQTAREN. The glyphs are Lucide `wallet` and `zap` ([ISC License](https://github.com/lucide-icons/lucide/blob/main/LICENSE)). The Arabic names are Tajawal Bold outlines converted to paths with [opentype.js](https://github.com/opentypejs/opentype.js) ([SIL Open Font License 1.1](https://scripts.sil.org/OFL) for the font), so the marks render the same without the webfont.
- **Notes:** These are identification badges in MUQTAREN colors, not the official Vodafone Cash or InstaPay logos. Both names are trademarks of their owners. Vendored locally, no runtime CDN.

## React Bits (Decrypted Text)

- **Use:** Local hash reveal in `apps/web/components/download/decrypted-text.tsx`. The checksum is shown in full when `prefers-reduced-motion` is set.
- **Source:** [DavidHDev/react-bits — DecryptedText](https://github.com/DavidHDev/react-bits/blob/main/src/content/TextAnimations/DecryptedText/DecryptedText.jsx) and [reactbits.dev/text-animations/decrypted-text](https://reactbits.dev/text-animations/decrypted-text).
- **License:** [MIT License](https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md).
- **Notes:** Behavior ported locally. No package install and no runtime CDN.

## Uiverse (CSS tactile press)

- **Use:** CSS-only press cue on the download, copy, and mirror controls in `apps/web/components/download/download.css`.
- **Source:** [uiverse.io](https://uiverse.io/).
- **License:** MIT for the CSS patterns published there.
- **Notes:** Recolored with `--mq-*`. No imported stylesheet and no runtime CDN.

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

## Magic UI landing ports (`apps/web/components/effects`)

- **Use:** `AnimatedBeam`, `NumberTicker`, `Marquee`, `BorderBeam`, and `ShimmerButton` on the public landing page. Motion is limited to `opacity` and `transform`, with a static diagram under `prefers-reduced-motion`.
- **Source:** [magicuidesign/magicui](https://github.com/magicuidesign/magicui) ([Animated Beam](https://magicui.design/docs/components/animated-beam), [Number Ticker](https://magicui.design/docs/components/number-ticker), [Marquee](https://magicui.design/docs/components/marquee), [Border Beam](https://magicui.design/docs/components/border-beam), [Shimmer Button](https://magicui.design/docs/components/shimmer-button)).
- **License:** [MIT License](https://opensource.org/license/mit).
- **Notes:** Reimplemented locally against `--mq-*`. No runtime CDN.

## Aceternity UI free spotlight and beams

- **Use:** Soft `Spotlight` and static `BackgroundBeams` behind the tunnel simulator (`apps/web/components/effects/spotlight.tsx`, `apps/web/components/effects/background-beams.tsx`).
- **Source:** Free components on [ui.aceternity.com](https://ui.aceternity.com/components/spotlight) and [background-beams](https://ui.aceternity.com/components/background-beams).
- **License:** MIT for the free components used here. Paid Aceternity components were not imported.
- **Notes:** Re-themed to `--mq-*`, clipped inside the obsidian panel, no neon glow, no CDN.

## 21st.dev hero bento and before/after

- **Use:** Asymmetric hero bento (`apps/web/components/landing/hero-bento.tsx`) and the manual-paste versus one-tap comparison (`apps/web/components/landing/before-after.tsx`).
- **Source:** Pattern reference from free blocks on [21st.dev](https://21st.dev/).
- **License:** MIT where the referenced block is MIT. This repo ships an original RTL layout, not a copied Pro block.
- **Notes:** Logical CSS only. Comparison uses the existing `LeafTabs` control.

## React Bits text motion

- **Use:** Word-level `SplitText` and `DecryptedText` in `apps/web/components/motion`. Arabic words stay intact so letter shaping is preserved. The decrypted line is a labeled demo host on `.invalid`.
- **Source:** [DavidHDev/react-bits](https://github.com/DavidHDev/react-bits) (`SplitText`, `DecryptedText`). `BlurText` was not ported because blur is outside the opacity/transform motion limit.
- **License:** [MIT License](https://opensource.org/license/mit).
- **Notes:** Local implementation. No runtime CDN.

## Playwright (`@playwright/test`)

- **Use:** Automated Chromium browser E2E, RTL layout, and Light/Dark visual regression verification in `apps/web` (devDependency only).
- **Source:** [microsoft/playwright](https://github.com/microsoft/playwright).
- **License:** [Apache-2.0 License](https://www.apache.org/licenses/LICENSE-2.0).

## Tailark, Park UI & Magic UI (Guide Patterns)

- **Use:** RTL FAQ accordion (`apps/web/components/guides/faq-accordion.tsx`), trust callout (`apps/web/components/guides/guides-hub.tsx`), sticky table-of-contents / copyable SHA-256 verification blocks (`apps/web/components/guides/guide-article-shell.tsx`, `apps/web/app/guides/verify-download/page.tsx`), and GPU `scaleX` reading progress indicator (`apps/web/components/guides/reading-progress.tsx`).
- **Source:** [tailark.com](https://tailark.com/), [park-ui.com](https://park-ui.com/), [magicui.design](https://magicui.design/).
- **License:** [MIT License](https://opensource.org/license/mit).
- **Notes:** Ported locally to `--mq-*` tokens with RTL logical properties (`origin-left rtl:origin-right`) and `prefers-reduced-motion` support; zero runtime CDNs.