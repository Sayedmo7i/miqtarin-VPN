import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { filterGuidesByDevice } from "@/components/guides/guides-hub";
import { middleware } from "@/middleware";
import {
  buildContentSecurityPolicy,
  buildRobotsConfig,
  buildSitemapEntries,
  generateCspNonce,
  shouldNoIndexPath,
} from "@/lib/security-headers";

describe("SEO & CSP Security Helpers", () => {
  it("builds a strict CSP with per-request nonce and zero external CDNs", () => {
    const nonce = generateCspNonce();
    expect(nonce.length).toBeGreaterThanOrEqual(16);
    expect(generateCspNonce()).not.toBe(nonce);

    const prodCsp = buildContentSecurityPolicy({
      nonce,
      isDev: false,
      upgradeInsecure: true,
    });
    expect(prodCsp).toContain("default-src 'self'");
    expect(prodCsp).toContain(`script-src 'self' 'nonce-${nonce}'`);
    expect(prodCsp).not.toContain("'unsafe-eval'");
    expect(prodCsp).toContain("object-src 'none'");
    expect(prodCsp).toContain("frame-ancestors 'none'");
    expect(prodCsp).toContain("base-uri 'self'");
    expect(prodCsp).toContain("form-action 'self'");
    expect(prodCsp).toContain("upgrade-insecure-requests");

    const devCsp = buildContentSecurityPolicy({
      nonce,
      isDev: true,
      upgradeInsecure: false,
    });
    expect(devCsp).toContain(`script-src 'self' 'nonce-${nonce}' 'unsafe-eval'`);
    expect(devCsp).not.toContain("upgrade-insecure-requests");
  });

  it("applies noindex to private/admin surfaces and keeps public routes indexable", () => {
    expect(shouldNoIndexPath("customer", "/")).toBe(false);
    expect(shouldNoIndexPath("customer", "/packages")).toBe(false);
    expect(shouldNoIndexPath("customer", "/download")).toBe(false);
    expect(shouldNoIndexPath("customer", "/guides")).toBe(false);
    expect(shouldNoIndexPath("customer", "/guides/faq")).toBe(false);

    expect(shouldNoIndexPath("customer", "/portal")).toBe(true);
    expect(shouldNoIndexPath("customer", "/login")).toBe(true);
    expect(shouldNoIndexPath("customer", "/register")).toBe(true);
    expect(shouldNoIndexPath("customer", "/auth/google/callback")).toBe(true);
    expect(shouldNoIndexPath("admin", "/")).toBe(true);
    expect(shouldNoIndexPath("admin", "/guides")).toBe(true);
  });

  it("generates host-aware robots.txt and public-only sitemap.xml entries", () => {
    const customerRobots = buildRobotsConfig("customer", "https://vpn.muqtaren.com");
    expect(customerRobots.sitemap).toBe("https://vpn.muqtaren.com/sitemap.xml");
    const rule = Array.isArray(customerRobots.rules)
      ? customerRobots.rules[0]
      : customerRobots.rules;
    expect(rule.disallow).toContain("/portal");
    expect(rule.disallow).toContain("/admin");

    const adminRobots = buildRobotsConfig("admin", "https://admin.vpn.muqtaren.com");
    expect(adminRobots.sitemap).toBeUndefined();
    const adminRule = Array.isArray(adminRobots.rules)
      ? adminRobots.rules[0]
      : adminRobots.rules;
    expect(adminRule.disallow).toBe("/");

    const sitemapUrls = buildSitemapEntries("https://vpn.muqtaren.com").map(
      (entry) => entry.url,
    );
    expect(sitemapUrls).toContain("https://vpn.muqtaren.com");
    expect(sitemapUrls).toContain("https://vpn.muqtaren.com/guides");
    expect(sitemapUrls).toContain(
      "https://vpn.muqtaren.com/guides/vodafone-instapay",
    );
    expect(sitemapUrls).toContain(
      "https://vpn.muqtaren.com/guides/export-profile-ios",
    );
    expect(sitemapUrls).toContain(
      "https://vpn.muqtaren.com/guides/verify-download",
    );
    expect(sitemapUrls).toContain("https://vpn.muqtaren.com/guides/faq");
    expect(sitemapUrls.some((url) => url.includes("/portal"))).toBe(false);
    expect(sitemapUrls.some((url) => url.includes("/admin"))).toBe(false);
  });

  it("emits CSP and security headers across middleware responses", () => {
    const guidesReq = new NextRequest("https://vpn.muqtaren.com/guides", {
      headers: { host: "vpn.muqtaren.com", "x-forwarded-proto": "https" },
    });
    const guidesRes = middleware(guidesReq);
    expect(guidesRes.status).toBe(200);
    expect(guidesRes.headers.get("content-security-policy")).toContain(
      "default-src 'self'",
    );
    expect(guidesRes.headers.get("x-frame-options")).toBe("DENY");
    expect(guidesRes.headers.get("x-content-type-options")).toBe("nosniff");
    expect(guidesRes.headers.get("referrer-policy")).toBe(
      "strict-origin-when-cross-origin",
    );
    expect(guidesRes.headers.get("x-robots-tag")).toBeNull();

    const portalReq = new NextRequest("https://vpn.muqtaren.com/portal", {
      headers: { host: "vpn.muqtaren.com", "x-forwarded-proto": "https" },
    });
    const portalRes = middleware(portalReq);
    expect(portalRes.headers.get("x-robots-tag")).toBe("noindex, nofollow");

    const blockedAdminReq = new NextRequest("https://vpn.muqtaren.com/admin", {
      headers: { host: "vpn.muqtaren.com", "x-forwarded-proto": "https" },
    });
    const blockedAdminRes = middleware(blockedAdminReq);
    expect(blockedAdminRes.status).toBe(404);
    expect(blockedAdminRes.headers.get("x-frame-options")).toBe("DENY");

    const adminHostReq = new NextRequest("https://admin.vpn.muqtaren.com/", {
      headers: { host: "admin.vpn.muqtaren.com", "x-forwarded-proto": "https" },
    });
    const adminHostRes = middleware(adminHostReq);
    expect(adminHostRes.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    expect(adminHostRes.headers.get("content-security-policy")).toContain(
      "frame-ancestors 'none'",
    );
  });

  it("filters interactive guide cards by selected device platform", () => {
    expect(filterGuidesByDevice("all")).toHaveLength(4);
    const iosGuides = filterGuidesByDevice("iOS");
    expect(iosGuides.map((g) => g.slug)).toEqual(["export-profile-ios", "faq"]);
    const winGuides = filterGuidesByDevice("Windows");
    expect(winGuides.map((g) => g.slug)).toEqual([
      "vodafone-instapay",
      "export-profile-ios",
      "verify-download",
      "faq",
    ]);
  });
});
