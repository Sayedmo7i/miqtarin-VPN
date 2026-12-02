import { describe, expect, it, vi } from "vitest";
import { handlePortalBff } from "@/lib/portal-bff";
import {
  ADMIN_COOKIE_NAME,
  CUSTOMER_COOKIE_NAME,
  createSessionPayload,
  encryptSession,
} from "@/lib/session";

const TEST_SECRET = "test-session-secret-with-more-than-32-characters";

async function makeCustomerCookie(
  token = "12|customer_secret_sanctum_token",
): Promise<string> {
  const payload = createSessionPayload("customer", token, {
    id: 42,
    username: "tarek",
  });
  const sealed = await encryptSession(payload, TEST_SECRET);
  return `${CUSTOMER_COOKIE_NAME}=${sealed}`;
}

describe("Customer Portal BFF (/api/portal/[...path])", () => {
  it("returns 404 on admin host origin", async () => {
    const cookie = await makeCustomerCookie();
    const mockFetch = vi.fn<typeof fetch>();

    const req = new Request(
      "https://admin.vpn.muqtaren.com/api/portal/wallet",
      {
        method: "GET",
        headers: {
          host: "admin.vpn.muqtaren.com",
          cookie,
        },
      },
    );

    const res = await handlePortalBff(req, ["wallet"], {
      fetchImpl: mockFetch,
      secretOverride: TEST_SECRET,
    });

    expect(res.status).toBe(404);
    expect(res.headers.get("cache-control")).toContain("no-store");
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("enforces validateMutatingOrigin on POST requests", async () => {
    const cookie = await makeCustomerCookie();
    const mockFetch = vi.fn<typeof fetch>();

    const missingOriginReq = new Request(
      "https://vpn.muqtaren.com/api/portal/recharges",
      {
        method: "POST",
        headers: {
          host: "vpn.muqtaren.com",
          cookie,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          amount: 100,
          gateway_code: "vodafone_cash:1",
          sender_detail: "01012345678",
        }),
      },
    );
    const missingRes = await handlePortalBff(missingOriginReq, ["recharges"], {
      fetchImpl: mockFetch,
      secretOverride: TEST_SECRET,
    });
    expect(missingRes.status).toBe(403);

    const mismatchOriginReq = new Request(
      "https://vpn.muqtaren.com/api/portal/store/purchase",
      {
        method: "POST",
        headers: {
          host: "vpn.muqtaren.com",
          origin: "https://attacker.example",
          cookie,
          "content-type": "application/json",
        },
        body: JSON.stringify({ package_id: 2 }),
      },
    );
    const mismatchRes = await handlePortalBff(
      mismatchOriginReq,
      ["store", "purchase"],
      {
        fetchImpl: mockFetch,
        secretOverride: TEST_SECRET,
      },
    );
    expect(mismatchRes.status).toBe(403);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("returns 401 when customer session cookie is missing, invalid, or an admin cookie", async () => {
    const mockFetch = vi.fn<typeof fetch>();

    const noCookieReq = new Request(
      "https://vpn.muqtaren.com/api/portal/wallet",
      {
        method: "GET",
        headers: { host: "vpn.muqtaren.com" },
      },
    );
    const noCookieRes = await handlePortalBff(noCookieReq, ["wallet"], {
      fetchImpl: mockFetch,
      secretOverride: TEST_SECRET,
    });
    expect(noCookieRes.status).toBe(401);

    const invalidReq = new Request(
      "https://vpn.muqtaren.com/api/portal/wallet",
      {
        method: "GET",
        headers: {
          host: "vpn.muqtaren.com",
          cookie: `${CUSTOMER_COOKIE_NAME}=tampered.cookie.value`,
        },
      },
    );
    const invalidRes = await handlePortalBff(invalidReq, ["wallet"], {
      fetchImpl: mockFetch,
      secretOverride: TEST_SECRET,
    });
    expect(invalidRes.status).toBe(401);
    expect(invalidRes.headers.get("set-cookie")).toContain(
      `${CUSTOMER_COOKIE_NAME}=;`,
    );

    const adminPayload = createSessionPayload("admin", "adm-tok", {
      id: 1,
      username: "admin",
      is_admin: true,
    });
    const adminCookie = `${ADMIN_COOKIE_NAME}=${await encryptSession(adminPayload, TEST_SECRET)}`;
    const adminOnlyReq = new Request(
      "https://vpn.muqtaren.com/api/portal/wallet",
      {
        method: "GET",
        headers: {
          host: "vpn.muqtaren.com",
          cookie: adminCookie,
        },
      },
    );
    const adminOnlyRes = await handlePortalBff(adminOnlyReq, ["wallet"], {
      fetchImpl: mockFetch,
      secretOverride: TEST_SECRET,
    });
    expect(adminOnlyRes.status).toBe(401);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("rejects unlisted routes, traversal, and unlisted methods with 404", async () => {
    const cookie = await makeCustomerCookie();
    const mockFetch = vi.fn<typeof fetch>();

    const cases: Array<{ method: string; segments: string[] }> = [
      { method: "GET", segments: [] },
      { method: "GET", segments: ["..", "admin", "dashboard"] },
      { method: "GET", segments: ["admin", "accounts"] },
      { method: "GET", segments: ["payment-gateways"] },
      { method: "GET", segments: ["store", "purchase"] },
      { method: "POST", segments: ["me"] },
      { method: "POST", segments: ["wallet"] },
      { method: "DELETE", segments: ["recharges"] },
      { method: "GET", segments: ["unknown"] },
    ];

    for (const testCase of cases) {
      const req = new Request(
        `https://vpn.muqtaren.com/api/portal/${testCase.segments.join("/")}`,
        {
          method: testCase.method,
          headers: {
            host: "vpn.muqtaren.com",
            origin: "https://vpn.muqtaren.com",
            cookie,
          },
        },
      );
      const res = await handlePortalBff(req, testCase.segments, {
        fetchImpl: mockFetch,
        secretOverride: TEST_SECRET,
      });
      expect(res.status).toBe(404);
      expect(res.headers.get("cache-control")).toContain("no-store");
    }

    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("maps every allowlisted GET route, forwards Bearer token, sets no-store, and never leaks token", async () => {
    const rawToken = "77|super_secret_customer_token";
    const cookie = await makeCustomerCookie(rawToken);

    const routeMap: Array<[string[], string]> = [
      [["me"], "/api/me"],
      [["wallet"], "/api/wallet"],
      [["packages"], "/api/packages"],
      [["gateways"], "/api/payment-gateways"],
      [["recharges"], "/api/recharges"],
      [["entitlements"], "/api/entitlements"],
      [["export-profile"], "/api/export-profile"],
    ];

    for (const [segments, expectedUpstreamPath] of routeMap) {
      const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
        new Response(
          JSON.stringify({
            ok: true,
            token: rawToken,
            plainTextToken: rawToken,
            webhook_secret: "should-never-leak",
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        ),
      );

      const req = new Request(
        `https://vpn.muqtaren.com/api/portal/${segments.join("/")}`,
        {
          method: "GET",
          headers: {
            host: "vpn.muqtaren.com",
            cookie,
          },
        },
      );

      const res = await handlePortalBff(req, segments, {
        fetchImpl: mockFetch,
        secretOverride: TEST_SECRET,
      });

      expect(res.status).toBe(200);
      expect(res.headers.get("cache-control")).toBe("no-store, private");
      const [upstreamUrl, init] = mockFetch.mock.calls[0]!;
      expect(new URL(String(upstreamUrl)).pathname).toBe(expectedUpstreamPath);
      expect(new Headers(init?.headers).get("authorization")).toBe(
        `Bearer ${rawToken}`,
      );

      const bodyText = await res.text();
      expect(bodyText).not.toContain(rawToken);
      expect(bodyText).not.toContain("plainTextToken");
      expect(bodyText).not.toContain("webhook_secret");
      expect(JSON.parse(bodyText)).toEqual({ ok: true });
    }
  });

  it("forwards sanitized body on POST recharges and POST store/purchase", async () => {
    const rawToken = "88|customer_post_token";
    const cookie = await makeCustomerCookie(rawToken);
    const mockFetch = vi.fn<typeof fetch>().mockImplementation(async () => {
      return new Response(JSON.stringify({ ok: true }), {
        status: 201,
        headers: { "content-type": "application/json" },
      });
    });

    const rechargeReq = new Request(
      "https://vpn.muqtaren.com/api/portal/recharges",
      {
        method: "POST",
        headers: {
          host: "vpn.muqtaren.com",
          origin: "https://vpn.muqtaren.com",
          cookie,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          amount: 150,
          gateway_code: "vodafone_cash:1",
          sender_detail: "01012345678",
          extra_malicious_field: "drop",
        }),
      },
    );
    const rechargeRes = await handlePortalBff(rechargeReq, ["recharges"], {
      fetchImpl: mockFetch,
      secretOverride: TEST_SECRET,
    });
    expect(rechargeRes.status).toBe(201);
    expect(JSON.parse(String(mockFetch.mock.calls[0]?.[1]?.body))).toEqual({
      amount: 150,
      gateway_code: "vodafone_cash:1",
      sender_detail: "01012345678",
    });

    const purchaseReq = new Request(
      "https://vpn.muqtaren.com/api/portal/store/purchase",
      {
        method: "POST",
        headers: {
          host: "vpn.muqtaren.com",
          origin: "https://vpn.muqtaren.com",
          cookie,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          package_id: 3,
          user_id: 999,
        }),
      },
    );
    const purchaseRes = await handlePortalBff(
      purchaseReq,
      ["store", "purchase"],
      {
        fetchImpl: mockFetch,
        secretOverride: TEST_SECRET,
      },
    );
    expect(purchaseRes.status).toBe(201);
    expect(
      new URL(String(mockFetch.mock.calls[1]?.[0])).pathname,
    ).toBe("/api/store/purchase");
    expect(JSON.parse(String(mockFetch.mock.calls[1]?.[1]?.body))).toEqual({
      package_id: 3,
    });
  });

  it("clears mq_customer_session cookie when upstream API returns 401", async () => {
    const cookie = await makeCustomerCookie();
    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ message: "Unauthenticated." }), {
        status: 401,
        headers: { "content-type": "application/json" },
      }),
    );

    const req = new Request(
      "https://vpn.muqtaren.com/api/portal/entitlements",
      {
        method: "GET",
        headers: {
          host: "vpn.muqtaren.com",
          cookie,
        },
      },
    );

    const res = await handlePortalBff(req, ["entitlements"], {
      fetchImpl: mockFetch,
      secretOverride: TEST_SECRET,
    });

    expect(res.status).toBe(401);
    expect(res.headers.get("cache-control")).toBe("no-store, private");
    const setCookie = res.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain(`${CUSTOMER_COOKIE_NAME}=;`);
    expect(setCookie.toLowerCase()).toContain("max-age=0");
  });
});
