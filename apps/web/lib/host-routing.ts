export type HostOrigin = "customer" | "admin";

export type HostRouteAction =
  | { type: "next" }
  | { type: "rewrite"; pathname: string }
  | { type: "block"; status: 404 };

export interface ResolveHostOriginInput {
  hostHeader: string | null;
  forwardedHostHeader?: string | null;
  queryHostOverride?: string | null;
  headerHostOverride?: string | null;
  allowNonProdOverrides?: boolean;
  appHost?: string;
  adminHost?: string;
}

const STATIC_BYPASS_PREFIXES = [
  "/_next/",
  "/assets/",
  "/fonts/",
];

const STATIC_BYPASS_EXACT = new Set([
  "/favicon.ico",
  "/favicon.svg",
  "/favicon.png",
  "/theme-init.js",
  "/robots.txt",
  "/sitemap.xml",
]);

const ADMIN_CONSOLE_ROOT_SEGMENTS = new Set([
  "login",
  "recharges",
  "sms-logs",
  "packages",
  "releases",
  "accounts",
  "panel-sync",
]);

export function normalizeHostname(rawHost: string | null | undefined): string {
  if (!rawHost) return "";
  const first = rawHost.split(",")[0]?.trim().toLowerCase() ?? "";
  if (!first) return "";
  // Handle IPv6 brackets or host:port
  if (first.startsWith("[")) {
    const endBracket = first.indexOf("]");
    return endBracket === -1 ? first : first.slice(0, endBracket + 1);
  }
  const colonIdx = first.indexOf(":");
  return colonIdx === -1 ? first : first.slice(0, colonIdx);
}

export function resolveHostOrigin(input: ResolveHostOriginInput): {
  origin: HostOrigin;
  normalizedHost: string;
} {
  const allowOverrides =
    input.allowNonProdOverrides ?? process.env.NODE_ENV !== "production";

  const candidateHost =
    (allowOverrides && (input.queryHostOverride || input.headerHostOverride)) ||
    input.forwardedHostHeader ||
    input.hostHeader;

  const normalizedHost = normalizeHostname(candidateHost);
  const configuredAdminHost = normalizeHostname(
    input.adminHost ?? process.env.ADMIN_HOST ?? "admin.vpn.muqtaren.com",
  );
  const configuredAppHost = normalizeHostname(
    input.appHost ??
      process.env.NEXT_PUBLIC_APP_HOST ??
      process.env.APP_HOST ??
      "vpn.muqtaren.com",
  );

  if (
    normalizedHost === configuredAdminHost ||
    normalizedHost === "admin.localhost" ||
    (configuredAppHost && normalizedHost === `admin.${configuredAppHost}`)
  ) {
    return { origin: "admin", normalizedHost };
  }

  return { origin: "customer", normalizedHost };
}

export function isStaticBypassPath(pathname: string): boolean {
  if (STATIC_BYPASS_EXACT.has(pathname)) {
    return true;
  }
  return STATIC_BYPASS_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export function resolveHostRouteAction(
  origin: HostOrigin,
  pathname: string,
): HostRouteAction {
  if (isStaticBypassPath(pathname)) {
    return { type: "next" };
  }

  if (origin === "customer") {
    if (
      pathname === "/admin" ||
      pathname.startsWith("/admin/") ||
      pathname === "/api/admin-session" ||
      pathname.startsWith("/api/admin-session/") ||
      pathname === "/api/admin-proxy" ||
      pathname.startsWith("/api/admin-proxy/")
    ) {
      return { type: "block", status: 404 };
    }

    return { type: "next" };
  }

  // Admin origin (admin.vpn.muqtaren.com)
  if (
    pathname === "/api/admin-session" ||
    pathname.startsWith("/api/admin-session/") ||
    pathname === "/api/admin-proxy" ||
    pathname.startsWith("/api/admin-proxy/") ||
    pathname === "/api/health"
  ) {
    return { type: "next" };
  }

  if (pathname.startsWith("/api/")) {
    return { type: "block", status: 404 };
  }

  if (pathname === "/admin" || pathname.startsWith("/admin/")) {
    return { type: "next" };
  }

  if (pathname === "/") {
    return { type: "rewrite", pathname: "/admin" };
  }

  const firstSegment = pathname.slice(1).split("/")[0] ?? "";
  if (ADMIN_CONSOLE_ROOT_SEGMENTS.has(firstSegment)) {
    return { type: "rewrite", pathname: `/admin${pathname}` };
  }

  // Block all customer/marketing routes (/, /portal, /download, /guides, /register, /auth, etc.)
  return { type: "block", status: 404 };
}
