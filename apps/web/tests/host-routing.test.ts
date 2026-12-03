import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { middleware } from "@/middleware";
import { resolveHostOrigin, resolveHostRouteAction } from "@/lib/host-routing";

describe("Host-Based Origin Isolation", () => {
  it("classifies vpn.muqtaren.com as customer and admin.vpn.muqtaren.com as admin", () => {
    expect(resolveHostOrigin({ hostHeader: "vpn.muqtaren.com" }).origin).toBe(
      "customer",
    );
    expect(
      resolveHostOrigin({ hostHeader: "admin.vpn.muqtaren.com" }).origin,
    ).toBe("admin");
    expect(
      resolveHostOrigin({ hostHeader: "admin.vpn.muqtaren.com:3000" }).origin,
    ).toBe("admin");
  });

  it("supports configurable APP_HOST / ADMIN_HOST and restricts query override in production", () => {
    expect(
      resolveHostOrigin({
        hostHeader: "ops.example.test",
        appHost: "portal.example.test",
        adminHost: "ops.example.test",
      }).origin,
    ).toBe("admin");

    expect(
      resolveHostOrigin({
        hostHeader: "vpn.muqtaren.com",
        queryHostOverride: "admin.vpn.muqtaren.com",
        allowNonProdOverrides: true,
      }).origin,
    ).toBe("admin");

    expect(
      resolveHostOrigin({
        hostHeader: "vpn.muqtaren.com",
        queryHostOverride: "admin.vpn.muqtaren.com",
        allowNonProdOverrides: false,
      }).origin,
    ).toBe("customer");
  });

  it("blocks /admin and /api/admin-session on customer host", () => {
    for (const path of [
      "/admin",
      "/admin/login",
      "/admin/recharges",
      "/api/admin-session",
      "/api/admin-session/login",
      "/api/admin-proxy",
      "/api/admin-proxy/dashboard",
    ]) {
      const req = new NextRequest(`https://vpn.muqtaren.com${path}`, {
        headers: { host: "vpn.muqtaren.com" },
      });
      const res = middleware(req);
      expect(res.status).toBe(404);
    }

    for (const path of ["/", "/packages", "/download", "/portal", "/api/session"]) {
      const req = new NextRequest(`https://vpn.muqtaren.com${path}`, {
        headers: { host: "vpn.muqtaren.com" },
      });
      const res = middleware(req);
      expect(res.status).toBe(200);
      expect(res.headers.get("x-middleware-rewrite")).toBeNull();
    }
  });

  it("routes admin.vpn.muqtaren.com to /admin/* and blocks customer routes", () => {
    const rootReq = new NextRequest("https://admin.vpn.muqtaren.com/", {
      headers: { host: "admin.vpn.muqtaren.com" },
    });
    const rootRes = middleware(rootReq);
    expect(rootRes.status).toBe(200);
    expect(rootRes.headers.get("x-middleware-rewrite")).toBe(
      "https://admin.vpn.muqtaren.com/admin",
    );

    const loginReq = new NextRequest("https://admin.vpn.muqtaren.com/login", {
      headers: { host: "admin.vpn.muqtaren.com" },
    });
    const loginRes = middleware(loginReq);
    expect(loginRes.status).toBe(200);
    expect(loginRes.headers.get("x-middleware-rewrite")).toBe(
      "https://admin.vpn.muqtaren.com/admin/login",
    );

    const adminApiReq = new NextRequest(
      "https://admin.vpn.muqtaren.com/api/admin-session/login",
      { headers: { host: "admin.vpn.muqtaren.com" } },
    );
    expect(middleware(adminApiReq).status).toBe(200);

    const adminProxyReq = new NextRequest(
      "https://admin.vpn.muqtaren.com/api/admin-proxy/dashboard",
      { headers: { host: "admin.vpn.muqtaren.com" } },
    );
    expect(middleware(adminProxyReq).status).toBe(200);

    for (const blockedPath of [
      "/portal",
      "/download",
      "/guides/ios",
      "/register",
      "/api/session",
      "/api/session/login",
    ]) {
      const req = new NextRequest(
        `https://admin.vpn.muqtaren.com${blockedPath}`,
        { headers: { host: "admin.vpn.muqtaren.com" } },
      );
      expect(middleware(req).status).toBe(404);
    }
  });

  it("bypasses static assets safely", () => {
    expect(resolveHostRouteAction("admin", "/assets/brand/logo-horizontal.svg")).toEqual({
      type: "next",
    });
    expect(resolveHostRouteAction("customer", "/fonts/tajawal/Tajawal-Bold.ttf")).toEqual({
      type: "next",
    });
  });
});
