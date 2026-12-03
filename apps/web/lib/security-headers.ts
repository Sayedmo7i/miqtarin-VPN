import type { MetadataRoute } from "next";
import type { HostOrigin } from "@/lib/host-routing";

export const DEFAULT_SITE_URL = "https://vpn.muqtaren.com";

export const PUBLIC_SITEMAP_PATHS = [
  { path: "/", priority: 1.0, changeFrequency: "daily" },
  { path: "/packages", priority: 0.9, changeFrequency: "daily" },
  { path: "/download", priority: 0.9, changeFrequency: "weekly" },
  { path: "/guides", priority: 0.85, changeFrequency: "weekly" },
  { path: "/guides/vodafone-instapay", priority: 0.8, changeFrequency: "monthly" },
  { path: "/guides/export-profile-ios", priority: 0.8, changeFrequency: "monthly" },
  { path: "/guides/verify-download", priority: 0.75, changeFrequency: "monthly" },
  { path: "/guides/faq", priority: 0.75, changeFrequency: "weekly" },
] as const;

export function getSiteUrl(override?: string): string {
  const raw =
    override ?? process.env.NEXT_PUBLIC_SITE_URL ?? DEFAULT_SITE_URL;
  return raw.replace(/\/+$/, "");
}

export function generateCspNonce(): string {
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

export interface BuildCspOptions {
  nonce: string;
  isDev?: boolean;
  upgradeInsecure?: boolean;
}

export function buildContentSecurityPolicy({
  nonce,
  isDev = false,
  upgradeInsecure = false,
}: BuildCspOptions): string {
  const scriptSrc = [
    "'self'",
    `'nonce-${nonce}'`,
    ...(isDev ? ["'unsafe-eval'"] : []),
  ].join(" ");

  const directives = [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "connect-src 'self'",
    "media-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ];

  if (upgradeInsecure) {
    directives.push("upgrade-insecure-requests");
  }

  return directives.join("; ");
}

const NOINDEX_PREFIXES = [
  "/portal",
  "/login",
  "/register",
  "/auth",
  "/admin",
  "/api",
] as const;

export function shouldNoIndexPath(
  origin: HostOrigin,
  pathname: string,
): boolean {
  if (origin === "admin") {
    return true;
  }

  return NOINDEX_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export function buildRobotsConfig(
  origin: HostOrigin,
  siteUrl = getSiteUrl(),
): MetadataRoute.Robots {
  if (origin === "admin") {
    return {
      rules: [
        {
          userAgent: "*",
          disallow: "/",
        },
      ],
    };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/portal",
          "/portal/",
          "/api/",
          "/admin",
          "/admin/",
          "/auth/",
          "/login",
          "/register",
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}

export function buildSitemapEntries(
  siteUrl = getSiteUrl(),
  lastModified = new Date(),
): MetadataRoute.Sitemap {
  return PUBLIC_SITEMAP_PATHS.map((entry) => ({
    url: entry.path === "/" ? siteUrl : `${siteUrl}${entry.path}`,
    lastModified,
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
  }));
}
