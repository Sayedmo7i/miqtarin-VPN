# VPN Commerce Context

Domain language for **MUQTAREN VPN** — the MUQTAREN Digital Solutions product for **Egypt only**: Egyptian Arabic experience, Wallet top-up via SMS Bridge, Package purchase from Wallet balance, Marzban-backed Connection Profiles, and in-app connect on Android and Windows.

## Language

**MUQTAREN VPN**:
The product name shown to Customers (Latin). Arabic display may use **مُقْتَرِن VPN**. Repo/path identifiers may keep legacy `miqtarin-VPN` spelling.
_Avoid_: miqtarin-VPN (UI), Phantom, NetMod

**Customer**:
A person who registers in the app or web portal, holds a **Wallet**, buys a **Package**, and connects through the in-app client or an **Export Profile**.
_Avoid_: Client, user (when referring to the paying person), account holder

**Account**:
The **Customer**'s login identity across the app and web portal. Identified by a unique username; may also bind email, phone, password, and optional Google sign-in. Not the VPN credential itself.
_Avoid_: User record (prefer Account), profile

**Wasender**:
External WhatsApp messaging API ([wasenderapi.com](https://wasenderapi.com/)) used to send OTP codes, alerts, and **Customer** notifications. Not used for payment matching.
_Avoid_: WhatsApp Business Cloud API (Meta), SMS OTP gateway

**Wallet**:
The **Customer**'s internal balance in **EGP** used to buy **Packages** after a successful Recharge.
_Avoid_: Credit (alone), balance account, points, multi-currency wallet

**Package**:
A sellable **Store** item defined in **Admin**: traffic quota + validity duration + concurrent-connection limit + price in **Wallet** currency + its own **Connection Profile** settings. Example: 150 GB / 30 days / 5 concurrent connections / SNI `ea.com`.
_Avoid_: Plan (ambiguous), config, code, subscription product (use Package)

**Store**:
The in-app and web portal catalog where a **Customer** spends **Wallet** balance to buy a **Package**.
_Avoid_: Shop, marketplace, recharge screen (recharge is Wallet top-up)

**Purchase**:
Spending **Wallet** balance to obtain an **Entitlement** from a **Package**. Does not go through **SMS Bridge**.
_Avoid_: Recharge (that is Wallet top-up), order (until needed)

**Entitlement**:
A **Customer**'s right derived from a **Purchase** of a **Package**. Exactly one **Entitlement** is **Active** at a time; further **Purchases** become **Queued** and start only after the Active one ends (traffic exhausted or validity elapsed). Connect/Export uses the Active **Entitlement**'s **Package** **Connection Profile**.
_Avoid_: Subscription (overloaded), license, activation alone

**Queued Entitlement**:
An **Entitlement** waiting to become Active after the current Active **Entitlement** ends. Keeps the **Package** settings it was bought with.
_Avoid_: Pending package (ambiguous with payment pending), stacked entitlement

**Concurrent Connection Limit**:
The maximum number of simultaneous VPN sessions allowed under an **Entitlement** (e.g. 5). Devices are not pre-registered.
_Avoid_: Device Slot, seat, registered device, license

**Payment Gateway**:
An **Admin**-configured receiving channel for top-ups (`vodafone_cash` or `instapay`), with webhook secret and account identifiers.
_Avoid_: Payment provider API, PSP

**Recharge Request**:
A **Customer**'s pending claim that they transferred money to a **Payment Gateway**; matched by SMS parse or approved manually by **Admin**.
_Avoid_: Payment Request, order (until checkout is defined), invoice

**SMS Bridge**:
Operational path where bank/wallet SMS arrives on a dedicated Android phone, is forwarded to a webhook, parsed, matched to a **Recharge Request**, and credits the **Wallet**.
_Avoid_: Bank API, official payment integration

**Admin**:
The operator who defines **Packages**, **App Releases**, and **Payment Gateways**, reviews unmatched **Recharge Requests**, and manages **Customers**.
_Avoid_: Owner, moderator

**Connection Profile**:
The fixed VLESS settings owned by a **Package** (host, port, security, SNI, ALPN, fingerprint, etc.). Different **Packages** may expose different profiles/locations. On Android/Windows the **Customer** connects in-app; they do not paste raw share links.
_Avoid_: Config code, VLESS URI (except Export Profile), global-only profile

**Export Profile**:
Web and iOS profile delivery: a shareable VLESS URI / subscription string (with QR code on the web portal) the **Customer** copies into a third-party client (e.g. v2raytun, Streisand, NetMod, v2rayNG). Not the primary Android/Windows in-app tunnel path.
_Avoid_: Config code (use Export Profile for the link or Package for the sellable item), Connection Profile (when meaning the in-app tunnel)

**App Release**:
An **Admin**-published client build artifact (Android `.apk` or Windows `.exe`/`.msix`) with version, release notes, download URL, and SHA-256 checksum served on the website Download Center alongside iOS third-party client setup links.
_Avoid_: Build blob, raw APK link without checksum

**Panel**:
Marzban on the VPN Host: issues and tracks VPN credentials, usage, expiry, and concurrent sessions. Invisible to Customers; driven by Laravel via API.
_Avoid_: 3X-UI (not chosen), aaPanel (App Host), custom Admin UI (that is Laravel Admin)

**App Host**:
Existing VPS running aaPanel where the Laravel Admin/API for MUQTAREN VPN is deployed.
_Avoid_: Panel (VPN), VPN Host

**VPN Host**:
Separate VPS that runs the Panel and terminates Customer tunnels / Connection Profiles.
_Avoid_: App Host, aaPanel server
