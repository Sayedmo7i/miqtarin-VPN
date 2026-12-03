import { describe, expect, it, vi } from "vitest";
import {
  handleCustomerRegister,
  handleSessionLogin,
  handleSessionLogout,
  handleSessionStatus,
} from "@/lib/bff-handlers";
import {
  ADMIN_COOKIE_NAME,
  CUSTOMER_COOKIE_NAME,
  createSessionPayload,
  decryptSession,
  encryptSession,
  validateMutatingOrigin,
} from "@/lib/session";

const TEST_SECRET = "test-session-secret-with-more-than-32-characters";

describe("Encrypted BFF Session & Origin Validation", () => {
  it("encrypts and decrypts payloads with role isolation and expiry enforcement", async () => {
    const payload = createSessionPayload("customer", "sanctum-token-123", {
      id: 7,
      username: "ahmed",
    });
    const sealed = await encryptSession(payload, TEST_SECRET);

    expect(sealed.startsWith("v1.")).toBe(true);
    expect(sealed).not.toContain("sanctum-token-123");

    const decryptedCustomer = await decryptSession(
      sealed,
      "customer",
      TEST_SECRET,
    );
    expect(decryptedCustomer?.token).toBe("sanctum-token-123");
    expect(decryptedCustomer?.user.username).toBe("ahmed");

    // Cross-role cookie must be rejected
    expect(await decryptSession(sealed, "admin", TEST_SECRET)).toBeNull();

    // Tampered cookie must be rejected
    const tampered = `${sealed.slice(0, -2)}aa`;
    expect(await decryptSession(tampered, "customer", TEST_SECRET)).toBeNull();

    // Expired cookie must be rejected
    expect(
      await decryptSession(
        sealed,
        "customer",
        TEST_SECRET,
        payload.expiresAt + 1000,
      ),
    ).toBeNull();
  });

  it("rejects missing or mismatched Origin on mutating requests", () => {
    const missingOriginReq = new Request(
      "https://vpn.muqtaren.com/api/session/login",
      {
        method: "POST",
        headers: { host: "vpn.muqtaren.com" },
      },
    );
    expect(validateMutatingOrigin(missingOriginReq).ok).toBe(false);

    const mismatchedOriginReq = new Request(
      "https://vpn.muqtaren.com/api/session/login",
      {
        method: "POST",
        headers: {
          host: "vpn.muqtaren.com",
          origin: "https://evil.example.com",
        },
      },
    );
    expect(validateMutatingOrigin(mismatchedOriginReq).ok).toBe(false);

    const validOriginReq = new Request(
      "https://vpn.muqtaren.com/api/session/login",
      {
        method: "POST",
        headers: {
          host: "vpn.muqtaren.com",
          origin: "https://vpn.muqtaren.com",
        },
      },
    );
    expect(validateMutatingOrigin(validOriginReq)).toEqual({ ok: true });
  });

  it("sets HttpOnly, Secure, SameSite=Lax mq_customer_session cookie on login without leaking token", async () => {
    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          user: { id: 12, username: "cairo_user" },
          token: "1|raw_sanctum_customer_token",
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      ),
    );

    const noOriginReq = new Request(
      "https://vpn.muqtaren.com/api/session/login",
      {
        method: "POST",
        headers: { host: "vpn.muqtaren.com", "content-type": "application/json" },
        body: JSON.stringify({ username: "cairo_user", password: "secret" }),
      },
    );
    const csrfRejected = await handleSessionLogin(noOriginReq, "customer", {
      fetchImpl: mockFetch,
      secretOverride: TEST_SECRET,
    });
    expect(csrfRejected.status).toBe(403);
    expect(mockFetch).not.toHaveBeenCalled();

    const validReq = new Request(
      "https://vpn.muqtaren.com/api/session/login",
      {
        method: "POST",
        headers: {
          host: "vpn.muqtaren.com",
          origin: "https://vpn.muqtaren.com",
          "content-type": "application/json",
        },
        body: JSON.stringify({ username: "cairo_user", password: "secret" }),
      },
    );

    const res = await handleSessionLogin(validReq, "customer", {
      fetchImpl: mockFetch,
      secretOverride: TEST_SECRET,
    });

    expect(res.status).toBe(200);
    const json = (await res.json()) as Record<string, unknown>;
    expect(json).toEqual({
      authenticated: true,
      user: { id: 12, username: "cairo_user" },
    });
    expect(json.token).toBeUndefined();

    const setCookie = res.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain(`${CUSTOMER_COOKIE_NAME}=v1.`);
    expect(setCookie.toLowerCase()).toContain("httponly");
    expect(setCookie.toLowerCase()).toContain("samesite=lax");
    expect(setCookie.toLowerCase()).toContain("secure");
    expect(setCookie).not.toContain("raw_sanctum_customer_token");

    const cookiePair = setCookie.split(";")[0] ?? "";
    const statusReq = new Request("https://vpn.muqtaren.com/api/session", {
      method: "GET",
      headers: {
        host: "vpn.muqtaren.com",
        cookie: cookiePair,
      },
    });
    const statusRes = await handleSessionStatus(statusReq, "customer", {
      secretOverride: TEST_SECRET,
    });
    expect(await statusRes.json()).toEqual({
      authenticated: true,
      user: { id: 12, username: "cairo_user" },
    });
  });

  it("isolates mq_admin_session to admin host and rejects customer host", async () => {
    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(
        JSON.stringify({
          user: { id: 1, username: "ops_admin", is_admin: true },
          token: "2|raw_sanctum_admin_token",
        }),
        { status: 200, headers: { "content-type": "application/json" } },
      ),
    );

    const wrongHostReq = new Request(
      "https://vpn.muqtaren.com/api/admin-session/login",
      {
        method: "POST",
        headers: {
          host: "vpn.muqtaren.com",
          origin: "https://vpn.muqtaren.com",
          "content-type": "application/json",
        },
        body: JSON.stringify({ username: "ops_admin", password: "secret" }),
      },
    );
    const blocked = await handleSessionLogin(wrongHostReq, "admin", {
      fetchImpl: mockFetch,
      secretOverride: TEST_SECRET,
    });
    expect(blocked.status).toBe(404);

    const adminReq = new Request(
      "https://admin.vpn.muqtaren.com/api/admin-session/login",
      {
        method: "POST",
        headers: {
          host: "admin.vpn.muqtaren.com",
          origin: "https://admin.vpn.muqtaren.com",
          "content-type": "application/json",
        },
        body: JSON.stringify({ username: "ops_admin", password: "secret" }),
      },
    );
    const adminRes = await handleSessionLogin(adminReq, "admin", {
      fetchImpl: mockFetch,
      secretOverride: TEST_SECRET,
    });
    expect(adminRes.status).toBe(200);
    const setCookie = adminRes.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain(`${ADMIN_COOKIE_NAME}=v1.`);
    expect(setCookie).not.toContain(CUSTOMER_COOKIE_NAME);
    expect(setCookie.toLowerCase()).toContain("httponly");
    expect(setCookie.toLowerCase()).toContain("samesite=lax");
    expect(setCookie.toLowerCase()).toContain("secure");

    const cookiePair = setCookie.split(";")[0] ?? "";
    const logoutReq = new Request(
      "https://admin.vpn.muqtaren.com/api/admin-session/logout",
      {
        method: "POST",
        headers: {
          host: "admin.vpn.muqtaren.com",
          origin: "https://admin.vpn.muqtaren.com",
          cookie: cookiePair,
        },
      },
    );
    const logoutRes = await handleSessionLogout(logoutReq, "admin", {
      fetchImpl: vi.fn<typeof fetch>().mockResolvedValue(
        new Response(JSON.stringify({ message: "Logged out." }), { status: 200 }),
      ),
      secretOverride: TEST_SECRET,
    });
    expect(logoutRes.status).toBe(200);
    const clearedCookie = logoutRes.headers.get("set-cookie") ?? "";
    expect(clearedCookie).toContain(`${ADMIN_COOKIE_NAME}=;`);
    expect(clearedCookie.toLowerCase()).toContain("max-age=0");
  });

  it("enforces Origin validation on customer register", async () => {
    const req = new Request("https://vpn.muqtaren.com/api/session/register", {
      method: "POST",
      headers: {
        host: "vpn.muqtaren.com",
        origin: "https://attacker.example",
        "content-type": "application/json",
      },
      body: JSON.stringify({ username: "new_user", password: "password123" }),
    });
    const res = await handleCustomerRegister(req);
    expect(res.status).toBe(403);
  });
});
