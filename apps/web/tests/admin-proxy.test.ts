import { describe, expect, it, vi } from "vitest";
import { handleAdminProxy } from "@/lib/admin-proxy";
import {
  ADMIN_COOKIE_NAME,
  createSessionPayload,
  encryptSession,
} from "@/lib/session";

const TEST_SECRET = "test-session-secret-with-more-than-32-characters";

async function makeAdminCookie(
  token = "2|secret_sanctum_admin_token",
  isAdmin = true,
): Promise<string> {
  const payload = createSessionPayload("admin", token, {
    id: 1,
    username: "ops_admin",
    is_admin: isAdmin,
  });
  const sealed = await encryptSession(payload, TEST_SECRET);
  return `${ADMIN_COOKIE_NAME}=${sealed}`;
}

describe("Admin API Proxy (/api/admin-proxy/[...path])", () => {
  it("returns 404 when called from customer host origin", async () => {
    const cookie = await makeAdminCookie();
    const mockFetch = vi.fn<typeof fetch>();

    const req = new Request(
      "https://vpn.muqtaren.com/api/admin-proxy/dashboard",
      {
        method: "GET",
        headers: {
          host: "vpn.muqtaren.com",
          cookie,
        },
      },
    );

    const res = await handleAdminProxy(req, ["dashboard"], {
      fetchImpl: mockFetch,
      secretOverride: TEST_SECRET,
    });

    expect(res.status).toBe(404);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("returns 401 when admin session cookie is missing or invalid", async () => {
    const mockFetch = vi.fn<typeof fetch>();

    const noCookieReq = new Request(
      "https://admin.vpn.muqtaren.com/api/admin-proxy/dashboard",
      {
        method: "GET",
        headers: { host: "admin.vpn.muqtaren.com" },
      },
    );
    const noCookieRes = await handleAdminProxy(noCookieReq, ["dashboard"], {
      fetchImpl: mockFetch,
      secretOverride: TEST_SECRET,
    });
    expect(noCookieRes.status).toBe(401);

    const customerPayload = createSessionPayload("customer", "cust-tok", {
      id: 9,
      username: "cust",
    });
    const customerCookie = `mq_customer_session=${await encryptSession(customerPayload, TEST_SECRET)}`;

    const wrongCookieReq = new Request(
      "https://admin.vpn.muqtaren.com/api/admin-proxy/dashboard",
      {
        method: "GET",
        headers: {
          host: "admin.vpn.muqtaren.com",
          cookie: customerCookie,
        },
      },
    );
    const wrongCookieRes = await handleAdminProxy(wrongCookieReq, ["dashboard"], {
      fetchImpl: mockFetch,
      secretOverride: TEST_SECRET,
    });
    expect(wrongCookieRes.status).toBe(401);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("enforces Origin CSRF validation on mutating requests", async () => {
    const cookie = await makeAdminCookie();
    const mockFetch = vi.fn<typeof fetch>();

    const missingOriginReq = new Request(
      "https://admin.vpn.muqtaren.com/api/admin-proxy/packages",
      {
        method: "POST",
        headers: {
          host: "admin.vpn.muqtaren.com",
          cookie,
          "content-type": "application/json",
        },
        body: JSON.stringify({ name: "Test" }),
      },
    );
    const resMissing = await handleAdminProxy(missingOriginReq, ["packages"], {
      fetchImpl: mockFetch,
      secretOverride: TEST_SECRET,
    });
    expect(resMissing.status).toBe(403);

    const mismatchOriginReq = new Request(
      "https://admin.vpn.muqtaren.com/api/admin-proxy/recharges/5/approve",
      {
        method: "POST",
        headers: {
          host: "admin.vpn.muqtaren.com",
          origin: "https://evil.example.com",
          cookie,
        },
      },
    );
    const resMismatch = await handleAdminProxy(
      mismatchOriginReq,
      ["recharges", "5", "approve"],
      {
        fetchImpl: mockFetch,
        secretOverride: TEST_SECRET,
      },
    );
    expect(resMismatch.status).toBe(403);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("rejects non-allowlisted paths, traversal, and disallowed HTTP methods", async () => {
    const cookie = await makeAdminCookie();
    const mockFetch = vi.fn<typeof fetch>();

    const blockedPaths: string[][] = [
      [],
      ["auth", "login"],
      ["..", "me"],
      ["packages", "abc"],
      ["packages", "1", "extra"],
      ["recharges", "1", "delete"],
      ["users"],
      ["releases", "0"],
    ];

    for (const segments of blockedPaths) {
      const req = new Request(
        `https://admin.vpn.muqtaren.com/api/admin-proxy/${segments.join("/")}`,
        {
          method: "GET",
          headers: { host: "admin.vpn.muqtaren.com", cookie },
        },
      );
      const res = await handleAdminProxy(req, segments, {
        fetchImpl: mockFetch,
        secretOverride: TEST_SECRET,
      });
      expect(res.status).toBe(404);
    }

    const wrongMethodReq = new Request(
      "https://admin.vpn.muqtaren.com/api/admin-proxy/dashboard",
      {
        method: "POST",
        headers: {
          host: "admin.vpn.muqtaren.com",
          origin: "https://admin.vpn.muqtaren.com",
          cookie,
        },
      },
    );
    const wrongMethodRes = await handleAdminProxy(
      wrongMethodReq,
      ["dashboard"],
      {
        fetchImpl: mockFetch,
        secretOverride: TEST_SECRET,
      },
    );
    expect(wrongMethodRes.status).toBe(405);
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("forwards allowlisted requests with Bearer token and query string without leaking token", async () => {
    const rawToken = "99|super_secret_sanctum_token";
    const cookie = await makeAdminCookie(rawToken);
    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          data: [{ id: 1, username: "ali" }],
          meta: { current_page: 2, total: 50 },
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      ),
    );

    const req = new Request(
      "https://admin.vpn.muqtaren.com/api/admin-proxy/accounts?q=ali&page=2",
      {
        method: "GET",
        headers: {
          host: "admin.vpn.muqtaren.com",
          cookie,
        },
      },
    );

    const res = await handleAdminProxy(req, ["accounts"], {
      fetchImpl: mockFetch,
      secretOverride: TEST_SECRET,
    });

    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toContain("no-store");
    expect(mockFetch).toHaveBeenCalledTimes(1);

    const [upstreamUrl, init] = mockFetch.mock.calls[0]!;
    expect(String(upstreamUrl)).toContain("/api/admin/accounts?q=ali&page=2");
    const sentHeaders = new Headers(init?.headers);
    expect(sentHeaders.get("authorization")).toBe(`Bearer ${rawToken}`);

    const bodyText = await res.text();
    expect(bodyText).not.toContain(rawToken);
    expect(JSON.parse(bodyText)).toEqual({
      data: [{ id: 1, username: "ali" }],
      meta: { current_page: 2, total: 50 },
    });
  });

  it("forwards 204 No Content on package/release DELETE", async () => {
    const cookie = await makeAdminCookie();
    const mockFetch = vi
      .fn<typeof fetch>()
      .mockResolvedValue(new Response(null, { status: 204 }));

    const req = new Request(
      "https://admin.vpn.muqtaren.com/api/admin-proxy/packages/14",
      {
        method: "DELETE",
        headers: {
          host: "admin.vpn.muqtaren.com",
          origin: "https://admin.vpn.muqtaren.com",
          cookie,
        },
      },
    );

    const res = await handleAdminProxy(req, ["packages", "14"], {
      fetchImpl: mockFetch,
      secretOverride: TEST_SECRET,
    });

    expect(res.status).toBe(204);
    expect(await res.text()).toBe("");
  });

  it("clears mq_admin_session cookie when upstream returns 401", async () => {
    const cookie = await makeAdminCookie();
    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ message: "Unauthenticated." }), {
        status: 401,
        headers: { "content-type": "application/json" },
      }),
    );

    const req = new Request(
      "https://admin.vpn.muqtaren.com/api/admin-proxy/ops/panel-sync",
      {
        method: "GET",
        headers: {
          host: "admin.vpn.muqtaren.com",
          cookie,
        },
      },
    );

    const res = await handleAdminProxy(req, ["ops", "panel-sync"], {
      fetchImpl: mockFetch,
      secretOverride: TEST_SECRET,
    });

    expect(res.status).toBe(401);
    const setCookie = res.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain(`${ADMIN_COOKIE_NAME}=;`);
    expect(setCookie.toLowerCase()).toContain("max-age=0");
  });
});
