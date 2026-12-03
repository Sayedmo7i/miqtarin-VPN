import { describe, expect, it, vi } from "vitest";
import { sanitizeSafeRedirect } from "@/lib/safe-redirect";
import {
  type CustomerAccountUser,
  handleCustomerRegisterAndLogin,
  handleEmailUpdate,
  handleGoogleCallback,
  handleGoogleRedirect,
  handlePhoneRequestOtp,
  handlePhoneVerifyOtp,
} from "@/lib/customer-auth-bff";
import {
  CUSTOMER_COOKIE_NAME,
  createSessionPayload,
  decryptSession,
  encryptSession,
  parseCookieValue,
} from "@/lib/session";

const TEST_SECRET = "test-session-secret-with-more-than-32-characters";

describe("sanitizeSafeRedirect", () => {
  it("allows safe internal customer destinations and preserves query params", () => {
    expect(sanitizeSafeRedirect("/portal")).toBe("/portal");
    expect(sanitizeSafeRedirect("/portal?buy=1")).toBe("/portal?buy=1");
    expect(sanitizeSafeRedirect("/portal?buy=2&step=wallet")).toBe(
      "/portal?buy=2&step=wallet",
    );
    expect(sanitizeSafeRedirect("/packages")).toBe("/packages");
    expect(sanitizeSafeRedirect("/download")).toBe("/download");
    expect(sanitizeSafeRedirect("/guides")).toBe("/guides");
    expect(sanitizeSafeRedirect("/guides/ios-export")).toBe(
      "/guides/ios-export",
    );
  });

  it("rejects protocol-relative, external URLs, backslashes, javascript:, and non-allowlisted paths", () => {
    expect(sanitizeSafeRedirect(null)).toBe("/portal");
    expect(sanitizeSafeRedirect(undefined)).toBe("/portal");
    expect(sanitizeSafeRedirect("")).toBe("/portal");
    expect(sanitizeSafeRedirect("   ")).toBe("/portal");
    expect(sanitizeSafeRedirect("//evil.com")).toBe("/portal");
    expect(sanitizeSafeRedirect("//evil.com/portal")).toBe("/portal");
    expect(sanitizeSafeRedirect("https://evil.com/portal")).toBe("/portal");
    expect(sanitizeSafeRedirect("http://evil.com")).toBe("/portal");
    expect(sanitizeSafeRedirect("/\\evil.com")).toBe("/portal");
    expect(sanitizeSafeRedirect("\\evil.com")).toBe("/portal");
    expect(sanitizeSafeRedirect("javascript:alert(1)")).toBe("/portal");
    expect(sanitizeSafeRedirect("/%2f/evil.com")).toBe("/portal");
    expect(sanitizeSafeRedirect("/admin")).toBe("/portal");
    expect(sanitizeSafeRedirect("/portal-evil")).toBe("/portal");
    expect(sanitizeSafeRedirect("/login")).toBe("/portal");
  });
});

describe("Customer Auth BFF Handlers", () => {
  it("registers customer, signs in via /api/login, sets HttpOnly cookie, and returns 201 without token", async () => {
    const mockFetch = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            user: { id: 19, username: "cairo_hero", created_at: "2026-12-01T10:00:00Z" },
          }),
          { status: 201, headers: { "content-type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            user: { id: 19, username: "cairo_hero", created_at: "2026-12-01T10:00:00Z" },
            token: "9|sanctum_register_secret_token",
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        ),
      );

    const req = new Request("https://vpn.muqtaren.com/api/session/register", {
      method: "POST",
      headers: {
        host: "vpn.muqtaren.com",
        origin: "https://vpn.muqtaren.com",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        username: "cairo_hero",
        password: "StrongPassword1!",
        password_confirmation: "StrongPassword1!",
      }),
    });

    const res = await handleCustomerRegisterAndLogin(req, {
      fetchImpl: mockFetch,
      secretOverride: TEST_SECRET,
    });

    expect(res.status).toBe(201);
    const body = (await res.json()) as Record<string, unknown>;
    expect(body).toEqual({
      authenticated: true,
      user: { id: 19, username: "cairo_hero", created_at: "2026-12-01T10:00:00Z" },
    });
    expect(body.token).toBeUndefined();

    const setCookie = res.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain(`${CUSTOMER_COOKIE_NAME}=v1.`);
    expect(setCookie.toLowerCase()).toContain("httponly");
    expect(setCookie.toLowerCase()).toContain("secure");
    expect(setCookie.toLowerCase()).toContain("samesite=lax");
    expect(setCookie).not.toContain("sanctum_register_secret_token");

    const cookieVal = parseCookieValue(setCookie.split(";")[0] ?? "", CUSTOMER_COOKIE_NAME);
    const decrypted = await decryptSession(cookieVal, "customer", TEST_SECRET);
    expect(decrypted?.token).toBe("9|sanctum_register_secret_token");
    expect(mockFetch).toHaveBeenCalledTimes(2);
  });

  it("blocks Google redirect on admin host and rejects non-allowlisted redirect_uri", async () => {
    const adminReq = new Request(
      "https://admin.vpn.muqtaren.com/api/session/google/redirect",
      {
        method: "GET",
        headers: { host: "admin.vpn.muqtaren.com" },
      },
    );
    const adminRes = await handleGoogleRedirect(adminReq, {
      secretOverride: TEST_SECRET,
    });
    expect(adminRes.status).toBe(404);

    const unlistedReq = new Request(
      "https://evil-proxy.example.com/api/session/google/redirect",
      {
        method: "GET",
        headers: { host: "evil-proxy.example.com" },
      },
    );
    const unlistedRes = await handleGoogleRedirect(unlistedReq, {
      secretOverride: TEST_SECRET,
      allowedRedirectUrisOverride: ["https://vpn.muqtaren.com/auth/google/callback"],
    });
    expect(unlistedRes.status).toBe(422);
  });

  it("builds allowlisted redirect_uri for Google OAuth redirect and exchanges callback without leaking token", async () => {
    const mockFetch = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            url: "https://accounts.google.com/o/oauth2/v2/auth?client_id=abc",
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            user: { id: 33, username: "google_ahmed", created_at: "2026-12-01T11:00:00Z" },
            token: "33|google_sanctum_secret",
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        ),
      );

    const redirectReq = new Request(
      "https://vpn.muqtaren.com/api/session/google/redirect",
      {
        method: "GET",
        headers: { host: "vpn.muqtaren.com" },
      },
    );
    const redirectRes = await handleGoogleRedirect(redirectReq, {
      fetchImpl: mockFetch,
      secretOverride: TEST_SECRET,
      allowedRedirectUrisOverride: ["https://vpn.muqtaren.com/auth/google/callback"],
    });
    expect(redirectRes.status).toBe(200);
    expect(await redirectRes.json()).toEqual({
      url: "https://accounts.google.com/o/oauth2/v2/auth?client_id=abc",
    });
    expect(String(mockFetch.mock.calls[0]?.[0])).toContain(
      `redirect_uri=${encodeURIComponent("https://vpn.muqtaren.com/auth/google/callback")}`,
    );

    const callbackReq = new Request(
      "https://vpn.muqtaren.com/api/session/google/callback",
      {
        method: "POST",
        headers: {
          host: "vpn.muqtaren.com",
          origin: "https://vpn.muqtaren.com",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          code: "oauth-code-123",
          state: "oauth-state-xyz",
          redirect_uri: "https://vpn.muqtaren.com/auth/google/callback",
        }),
      },
    );
    const callbackRes = await handleGoogleCallback(callbackReq, {
      fetchImpl: mockFetch,
      secretOverride: TEST_SECRET,
      allowedRedirectUrisOverride: ["https://vpn.muqtaren.com/auth/google/callback"],
    });
    expect(callbackRes.status).toBe(200);
    const cbJson = (await callbackRes.json()) as Record<string, unknown>;
    expect(cbJson).toEqual({
      authenticated: true,
      user: { id: 33, username: "google_ahmed", created_at: "2026-12-01T11:00:00Z" },
    });
    expect(cbJson.token).toBeUndefined();

    const setCookie = callbackRes.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain(`${CUSTOMER_COOKIE_NAME}=v1.`);
    expect(setCookie).not.toContain("google_sanctum_secret");
    expect(String(mockFetch.mock.calls[1]?.[0])).toContain(
      "/api/auth/google/callback?code=oauth-code-123&state=oauth-state-xyz",
    );
  });

  it("clears mq_customer_session cookie when upstream returns 401 on phone OTP request", async () => {
    const sealed = await encryptSession(
      createSessionPayload("customer", "expired-sanctum-token", {
        id: 5,
        username: "expired_user",
      }),
      TEST_SECRET,
    );
    const mockFetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ message: "Unauthenticated." }), {
        status: 401,
        headers: { "content-type": "application/json" },
      }),
    );

    const req = new Request(
      "https://vpn.muqtaren.com/api/session/phone/request-otp",
      {
        method: "POST",
        headers: {
          host: "vpn.muqtaren.com",
          origin: "https://vpn.muqtaren.com",
          cookie: `${CUSTOMER_COOKIE_NAME}=${encodeURIComponent(sealed)}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ phone: "+201012345678" }),
      },
    );

    const res = await handlePhoneRequestOtp(req, {
      fetchImpl: mockFetch,
      secretOverride: TEST_SECRET,
    });
    expect(res.status).toBe(401);
    const setCookie = res.headers.get("set-cookie") ?? "";
    expect(setCookie).toContain(`${CUSTOMER_COOKIE_NAME}=;`);
    expect(setCookie.toLowerCase()).toContain("max-age=0");
  });

  it("verifies phone OTP and updates email while re-encrypting mq_customer_session with updated user", async () => {
    const sealed = await encryptSession(
      createSessionPayload("customer", "live-sanctum-token", {
        id: 7,
        username: "nour_eg",
      }),
      TEST_SECRET,
    );

    const mockFetch = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            status: "verified",
            user: {
              id: 7,
              username: "nour_eg",
              email: null,
              phone: "+201012345678",
              phone_local: "01012345678",
              phone_verified_at: "2026-12-02T10:00:00Z",
            },
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            user: {
              id: 7,
              username: "nour_eg",
              email: "nour@example.com",
              phone: "+201012345678",
              phone_local: "01012345678",
              phone_verified_at: "2026-12-02T10:00:00Z",
            },
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        ),
      );

    const verifyReq = new Request(
      "https://vpn.muqtaren.com/api/session/phone/verify-otp",
      {
        method: "POST",
        headers: {
          host: "vpn.muqtaren.com",
          origin: "https://vpn.muqtaren.com",
          cookie: `${CUSTOMER_COOKIE_NAME}=${encodeURIComponent(sealed)}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ phone: "+201012345678", code: "482910" }),
      },
    );

    const verifyRes = await handlePhoneVerifyOtp(verifyReq, {
      fetchImpl: mockFetch,
      secretOverride: TEST_SECRET,
    });
    expect(verifyRes.status).toBe(200);
    const verifyJson = (await verifyRes.json()) as Record<string, unknown>;
    expect(verifyJson.status).toBe("verified");
    expect((verifyJson.user as Record<string, unknown>).phone).toBe("+201012345678");
    expect(verifyJson.token).toBeUndefined();

    const updatedCookie = verifyRes.headers.get("set-cookie")?.split(";")[0] ?? "";
    const emailReq = new Request("https://vpn.muqtaren.com/api/session/email", {
      method: "PATCH",
      headers: {
        host: "vpn.muqtaren.com",
        origin: "https://vpn.muqtaren.com",
        cookie: updatedCookie,
        "content-type": "application/json",
      },
      body: JSON.stringify({ email: "nour@example.com" }),
    });

    const emailRes = await handleEmailUpdate(emailReq, {
      fetchImpl: mockFetch,
      secretOverride: TEST_SECRET,
    });
    expect(emailRes.status).toBe(200);
    const emailJson = (await emailRes.json()) as Record<string, unknown>;
    expect((emailJson.user as Record<string, unknown>).email).toBe("nour@example.com");
    expect(emailJson.token).toBeUndefined();

    const finalCookieVal = parseCookieValue(
      emailRes.headers.get("set-cookie")?.split(";")[0] ?? "",
      CUSTOMER_COOKIE_NAME,
    );
    const finalSession = await decryptSession(finalCookieVal, "customer", TEST_SECRET);
    expect(finalSession?.token).toBe("live-sanctum-token");
    const finalUser = finalSession?.user as CustomerAccountUser | undefined;
    expect(finalUser?.email).toBe("nour@example.com");
    expect(finalUser?.phone).toBe("+201012345678");
  });

  it("rejects malformed OTP locally, enforces Origin on Google callback, and clears cookie on email 401", async () => {
    const sealed = await encryptSession(
      createSessionPayload("customer", "live-sanctum-token", {
        id: 8,
        username: "edge_user",
      }),
      TEST_SECRET,
    );
    const mockFetch = vi.fn<typeof fetch>();

    const badOtpReq = new Request(
      "https://vpn.muqtaren.com/api/session/phone/verify-otp",
      {
        method: "POST",
        headers: {
          host: "vpn.muqtaren.com",
          origin: "https://vpn.muqtaren.com",
          cookie: `${CUSTOMER_COOKIE_NAME}=${encodeURIComponent(sealed)}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ phone: "+201012345678", code: "123" }),
      },
    );
    const badOtpRes = await handlePhoneVerifyOtp(badOtpReq, {
      fetchImpl: mockFetch,
      secretOverride: TEST_SECRET,
    });
    expect(badOtpRes.status).toBe(422);
    expect(mockFetch).not.toHaveBeenCalled();

    const badOriginCb = new Request(
      "https://vpn.muqtaren.com/api/session/google/callback",
      {
        method: "POST",
        headers: {
          host: "vpn.muqtaren.com",
          origin: "https://evil.example.com",
          "content-type": "application/json",
        },
        body: JSON.stringify({ code: "abc" }),
      },
    );
    const badOriginRes = await handleGoogleCallback(badOriginCb, {
      fetchImpl: mockFetch,
      secretOverride: TEST_SECRET,
    });
    expect(badOriginRes.status).toBe(403);

    const evilRedirectCb = new Request(
      "https://vpn.muqtaren.com/api/session/google/callback",
      {
        method: "POST",
        headers: {
          host: "vpn.muqtaren.com",
          origin: "https://vpn.muqtaren.com",
          "content-type": "application/json",
        },
        body: JSON.stringify({
          code: "abc",
          redirect_uri: "https://evil.example.com/auth/google/callback",
        }),
      },
    );
    const evilRedirectRes = await handleGoogleCallback(evilRedirectCb, {
      fetchImpl: mockFetch,
      secretOverride: TEST_SECRET,
      allowedRedirectUrisOverride: ["https://vpn.muqtaren.com/auth/google/callback"],
    });
    expect(evilRedirectRes.status).toBe(422);

    const mock401Fetch = vi.fn<typeof fetch>().mockResolvedValue(
      new Response(JSON.stringify({ message: "Unauthenticated." }), {
        status: 401,
        headers: { "content-type": "application/json" },
      }),
    );
    const expiredEmailReq = new Request(
      "https://vpn.muqtaren.com/api/session/email",
      {
        method: "PATCH",
        headers: {
          host: "vpn.muqtaren.com",
          origin: "https://vpn.muqtaren.com",
          cookie: `${CUSTOMER_COOKIE_NAME}=${encodeURIComponent(sealed)}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ email: "edge@example.com" }),
      },
    );
    const expiredEmailRes = await handleEmailUpdate(expiredEmailReq, {
      fetchImpl: mock401Fetch,
      secretOverride: TEST_SECRET,
    });
    expect(expiredEmailRes.status).toBe(401);
    expect(expiredEmailRes.headers.get("set-cookie")).toContain("Max-Age=0");
  });
});
