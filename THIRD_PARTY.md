# Third-party components

## Tajawal (Google Fonts)

- **Use:** Arabic UI typeface for the App Host Admin Blade panel (`apps/api/public/fonts/tajawal`, `apps/api/public/css/admin.css`).
- **Source:** [google/fonts — ofl/tajawal](https://github.com/google/fonts/tree/main/ofl/tajawal)
- **License:** [SIL Open Font License 1.1](https://scripts.sil.org/OFL)
- **Notes:** Vendored locally (no runtime CDN).

## flutter_sing_box

- **Use:** In-app VPN tunnel on Android (VpnService) and Windows (system service / TUN or system proxy).
- **Package:** [flutter_sing_box](https://pub.dev/packages/flutter_sing_box) (pinned in `apps/mobile/pubspec.yaml`).
- **License:** [GPL-3.0](https://www.gnu.org/licenses/gpl-3.0.html).
- **Obligations:** Distribute source or offer corresponding source for this dependency and any combined work per GPL-3.0 when shipping binaries. Keep this notice with distributions.