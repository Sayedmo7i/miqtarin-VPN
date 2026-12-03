# Generalize Web Store + Export Profile and serve Admin-managed App Releases

Customers can register, top up their Wallet (Vodafone Cash / InstaPay via SMS Bridge), purchase Packages, and retrieve their Export Profile (VLESS URI, subscription link, and QR code) directly on the web portal using the same Account and Entitlement queue as the mobile app, rather than introducing a separate guest-config checkout. App Download Center links (Android `.apk`, Windows `.exe`/`.msix`, and iOS third-party client setup guides) are managed in Laravel Admin (`AppRelease` records with version, release notes, and SHA-256 checksums) and served via App Host / GitHub Releases mirrors.

## Considered Options

- **Guest one-off config checkout without Account/Wallet**: Breaks ADR 0014 (`one-marzban-user-per-account`), ADR 0005 (`wallet-then-store-purchase`), and ADR 0007 (`entitlement-queue`).
- **Catalog-only landing page with static download links**: Cannot sell Export Profiles on the web or keep APK/EXE checksums and release versions synchronized from Admin.
