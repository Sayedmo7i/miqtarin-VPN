# Separate Next.js web platform (`apps/web`) from Laravel API (`apps/api`)

The customer-facing landing page, Package/Export Profile storefront, App Download Center, and Customer Web Portal live at `https://vpn.muqtaren.com/`, and the Admin UI lives at `https://admin.vpn.muqtaren.com/`, both served by `apps/web` (Next.js App Router + TypeScript + Tailwind CSS + `shadcn/ui` + Radix UI + Lucide) consuming `https://vpn.api.muqtaren.com/` (`apps/api`) over REST.

## Considered Options

- **Laravel Blade + vanilla CSS/JS inside `apps/api`**: Keeps one deployment on aaPanel, but requires manually porting every React component from `shadcn/ui`, `21st.dev`, `Magic UI`, and `Aceternity UI` to vanilla JS/HTML.
- **Inertia.js + React inside `apps/api`**: Mixes React assets into Laravel instead of keeping `vpn.api.muqtaren.com` as a pure JSON API.

## Consequences

- `apps/api` remains the single source of truth for commerce, Wallet, SMS Bridge, Marzban sync, and Admin authorization.
- `apps/web` authenticates both Customers and Admins via Next.js BFF route handlers storing Sanctum tokens in separate `HttpOnly`, `Secure`, `SameSite=Lax` cookies so tokens are never exposed to browser `localStorage`.
