import http from "node:http";
import { spawn, type ChildProcess } from "node:child_process";
import path from "node:path";
import { expect, test } from "@playwright/test";

const PORT = Number(process.env.PLAYWRIGHT_PORT ?? 3111);
const API_PORT = Number(process.env.PLAYWRIGHT_API_PORT ?? 4021);
const BASE_URL = process.env.PLAYWRIGHT_BASE_URL ?? `http://127.0.0.1:${PORT}`;
const VALID_OTP = "482910";

interface MockUser {
  id: number;
  username: string;
  password: string | null;
  email: string | null;
  phone: string | null;
  phone_local: string | null;
  phone_verified_at: string | null;
  created_at: string;
}

function readJsonBody(req: http.IncomingMessage): Promise<Record<string, unknown>> {
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk) => {
      raw += String(chunk);
    });
    req.on("end", () => {
      try {
        resolve((JSON.parse(raw || "{}") as Record<string, unknown>) ?? {});
      } catch {
        resolve({});
      }
    });
  });
}

function normalizeEg(input: string): { e164: string; local: string } | null {
  let digits = input.replace(/\D+/g, "");
  if (digits.startsWith("20") && digits.length >= 12) {
    digits = `0${digits.slice(2)}`;
  }
  if (!digits.startsWith("0") && digits.length === 10 && digits.startsWith("1")) {
    digits = `0${digits}`;
  }
  if (!/^01[0125]\d{8}$/.test(digits)) return null;
  return {
    local: digits,
    e164: `+20${digits.slice(1)}`,
  };
}

function toPublicAccount(user: MockUser) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    phone: user.phone,
    phone_local: user.phone_local,
    phone_verified_at: user.phone_verified_at,
    created_at: user.created_at,
  };
}

async function waitForHealth(url: string, timeoutMs = 45_000): Promise<void> {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

test.describe("Customer Auth, Google OAuth & Wasender OTP", () => {
  test.describe.configure({ mode: "serial" });

  let apiServer: http.Server | null = null;
  let nextProcess: ChildProcess | null = null;

  test.beforeAll(async ({}, testInfo) => {
    testInfo.setTimeout(90_000);

    const usersByUsername = new Map<string, MockUser>([
      [
        "login_tester",
        {
          id: 99,
          username: "login_tester",
          password: "StrongPass123!",
          email: "login.tester@example.com",
          phone: "+201012345678",
          phone_local: "01012345678",
          phone_verified_at: "2026-12-01T10:00:00Z",
          created_at: "2026-12-01T10:00:00Z",
        },
      ],
    ]);
    const usersByToken = new Map<string, MockUser>();
    let nextId = 100;

    apiServer = http.createServer(async (req, res) => {
      const url = new URL(req.url ?? "/", `http://127.0.0.1:${API_PORT}`);
      const pathname = url.pathname;
      const sendJson = (status: number, data: unknown) => {
        res.writeHead(status, { "content-type": "application/json" });
        res.end(JSON.stringify(data));
      };

      if (pathname === "/health" || pathname === "/api/health") {
        return sendJson(200, { status: "ok" });
      }

      if (req.method === "POST" && pathname === "/api/register") {
        const body = await readJsonBody(req);
        const username = String(body.username ?? "").trim();
        const password = String(body.password ?? "");
        const confirm = String(body.password_confirmation ?? "");

        if (!username || password.length < 8 || password !== confirm) {
          return sendJson(422, {
            message: "The given data was invalid.",
            errors: {
              ...(usersByUsername.has(username)
                ? { username: ["اسم المستخدم مستخدم بالفعل."] }
                : {}),
              ...(password !== confirm
                ? { password: ["تأكيد كلمة المرور غير متطابق."] }
                : {}),
            },
          });
        }
        if (usersByUsername.has(username)) {
          return sendJson(422, {
            message: "اسم المستخدم مستخدم بالفعل.",
            errors: { username: ["اسم المستخدم مستخدم بالفعل."] },
          });
        }

        const user: MockUser = {
          id: nextId++,
          username,
          password,
          email: null,
          phone: null,
          phone_local: null,
          phone_verified_at: null,
          created_at: new Date().toISOString(),
        };
        usersByUsername.set(username, user);
        return sendJson(201, { user: toPublicAccount(user) });
      }

      if (req.method === "POST" && pathname === "/api/login") {
        const body = await readJsonBody(req);
        const username = String(body.username ?? "").trim();
        const password = String(body.password ?? "");
        const user = usersByUsername.get(username);
        if (!user || user.password !== password) {
          return sendJson(422, {
            message: "بيانات الدخول غير صحيحة.",
            errors: { username: ["اسم المستخدم أو كلمة المرور غير صحيحة."] },
          });
        }
        const token = `mock-sanctum-token-${user.id}-${Date.now()}`;
        usersByToken.set(token, user);
        return sendJson(200, {
          user: toPublicAccount(user),
          token,
        });
      }

      if (req.method === "GET" && pathname === "/api/auth/google/redirect") {
        const redirectUri = url.searchParams.get("redirect_uri") ?? "";
        const expected = `${BASE_URL}/auth/google/callback`;
        if (redirectUri !== expected) {
          return sendJson(422, {
            message: "The provided redirect_uri is not allowed.",
            errors: { redirect_uri: ["The provided redirect_uri is not allowed."] },
          });
        }
        const mockAuthorizeUrl = `${redirectUri}?code=mock-google-code-777&state=mock-state-888`;
        return sendJson(200, { url: mockAuthorizeUrl });
      }

      if (req.method === "GET" && pathname === "/api/auth/google/callback") {
        const code = url.searchParams.get("code") ?? "";
        const redirectUri = url.searchParams.get("redirect_uri") ?? "";
        if (code !== "mock-google-code-777" || redirectUri !== `${BASE_URL}/auth/google/callback`) {
          return sendJson(422, { message: "Invalid Google OAuth callback." });
        }
        let googleUser = usersByUsername.get("google_cairo");
        if (!googleUser) {
          googleUser = {
            id: nextId++,
            username: "google_cairo",
            password: null,
            email: "google.cairo@example.com",
            phone: null,
            phone_local: null,
            phone_verified_at: null,
            created_at: new Date().toISOString(),
          };
          usersByUsername.set("google_cairo", googleUser);
        }
        const token = `mock-google-sanctum-${googleUser.id}`;
        usersByToken.set(token, googleUser);
        return sendJson(200, {
          user: toPublicAccount(googleUser),
          token,
        });
      }

      const authHeader = req.headers.authorization ?? "";
      const bearerToken = authHeader.startsWith("Bearer ")
        ? authHeader.slice(7).trim()
        : "";
      const authedUser = bearerToken ? usersByToken.get(bearerToken) : undefined;

      if (req.method === "POST" && pathname === "/api/me/phone/request-otp") {
        if (!authedUser) return sendJson(401, { message: "Unauthenticated." });
        const body = await readJsonBody(req);
        const norm = normalizeEg(String(body.phone ?? ""));
        if (!norm) {
          return sendJson(422, {
            message: "Enter a valid Egyptian mobile number.",
            errors: { phone: ["أدخل رقم موبايل مصري صحيح."] },
          });
        }
        return sendJson(200, {
          status: "sent",
          message: "Verification code sent via WhatsApp.",
        });
      }

      if (req.method === "POST" && pathname === "/api/me/phone/verify-otp") {
        if (!authedUser) return sendJson(401, { message: "Unauthenticated." });
        const body = await readJsonBody(req);
        const norm = normalizeEg(String(body.phone ?? ""));
        const code = String(body.code ?? "");
        if (!norm) {
          return sendJson(422, {
            message: "Enter a valid Egyptian mobile number.",
            errors: { phone: ["أدخل رقم موبايل مصري صحيح."] },
          });
        }
        if (code !== VALID_OTP) {
          return sendJson(422, {
            message: "The verification code is incorrect.",
            errors: { code: ["رمز التحقق غير صحيح."] },
          });
        }
        authedUser.phone = norm.e164;
        authedUser.phone_local = norm.local;
        authedUser.phone_verified_at = new Date().toISOString();
        return sendJson(200, {
          status: "verified",
          user: toPublicAccount(authedUser),
        });
      }

      if ((req.method === "PATCH" || req.method === "PUT") && pathname === "/api/me/email") {
        if (!authedUser) return sendJson(401, { message: "Unauthenticated." });
        const body = await readJsonBody(req);
        const email = String(body.email ?? "").trim();
        if (!email.includes("@")) {
          return sendJson(422, {
            message: "Invalid email.",
            errors: { email: ["البريد الإلكتروني غير صحيح."] },
          });
        }
        authedUser.email = email;
        return sendJson(200, {
          user: toPublicAccount(authedUser),
        });
      }

      if (req.method === "POST" && pathname === "/api/logout") {
        if (bearerToken) usersByToken.delete(bearerToken);
        return sendJson(200, { message: "Logged out." });
      }

      return sendJson(404, { message: "Not found" });
    });

    await new Promise<void>((resolve) => {
      apiServer!.listen(API_PORT, "127.0.0.1", () => resolve());
    });

    // Boot an isolated dev server with its own distDir so `.next` is never overwritten mid-suite.
    let alreadyRunning = false;
    try {
      const probe = await fetch(`${BASE_URL}/api/health`);
      alreadyRunning = probe.ok;
    } catch {
      alreadyRunning = false;
    }

    if (!alreadyRunning) {
      const webRoot = path.resolve(process.cwd());
      const nextBin = path.join(webRoot, "node_modules", ".bin", "next");
      nextProcess = spawn(nextBin, ["dev", "--turbopack", "-p", String(PORT)], {
        cwd: webRoot,
        detached: true,
        env: {
          ...process.env,
          NODE_ENV: "development",
          NEXT_DIST_DIR: ".next-e2e-auth",
          API_BASE_URL: `http://127.0.0.1:${API_PORT}`,
          SESSION_SECRET: "e2e-test-session-secret-more-than-32-chars",
          GOOGLE_ALLOWED_REDIRECT_URIS: `${BASE_URL}/auth/google/callback`,
        },
        stdio: "pipe",
      });
      await waitForHealth(`${BASE_URL}/api/health`, 75_000);
      await Promise.all([
        fetch(`${BASE_URL}/login`).catch(() => null),
        fetch(`${BASE_URL}/register`).catch(() => null),
        fetch(`${BASE_URL}/auth/google/callback?error=access_denied`).catch(() => null),
        fetch(`${BASE_URL}/packages`).catch(() => null),
      ]);
    }
  });

  test.afterAll(async () => {
    if (nextProcess?.pid) {
      try {
        process.kill(-nextProcess.pid, "SIGTERM");
      } catch {
        nextProcess.kill("SIGTERM");
      }
      await new Promise((r) => setTimeout(r, 400));
      try {
        process.kill(-nextProcess.pid, "SIGKILL");
      } catch {
        // already exited
      }
    }
    if (apiServer) {
      await new Promise<void>((resolve) => apiServer!.close(() => resolve()));
    }
  });

  test("register sets HttpOnly mq_customer_session with zero localStorage tokens, and completes Wasender OTP & email binding", async ({
    page,
    context,
  }) => {
    await context.clearCookies();
    await page.goto(`${BASE_URL}/register`);

    await expect(
      page.getByRole("heading", { level: 1, name: "إنشاء حساب مُقْتَرِن" }),
    ).toBeVisible();

    const uniqueUser = `cairo_${Date.now()}`;
    await page.getByLabel("اسم المستخدم").fill(uniqueUser);

    const passInput = page.locator("#register-password");
    await passInput.fill("StrongPass123!");
    await expect(page.getByRole("progressbar", { name: "مؤشر قوة كلمة المرور" })).toHaveAttribute(
      "aria-valuenow",
      "4",
    );

    const toggleBtn = page.getByRole("button", { name: "إظهار كلمة المرور" }).first();
    await toggleBtn.click();
    await expect(passInput).toHaveAttribute("type", "text");

    await page.locator("#register-password-confirmation").fill("StrongPass123!");
    await page.getByRole("button", { name: "إنشاء الحساب والمتابعة" }).click();

    await expect(
      page.getByRole("heading", { level: 2, name: "تأكيد رقم الواتساب والبريد" }),
    ).toBeVisible();

    const cookies = await context.cookies();
    const sessionCookie = cookies.find((c) => c.name === "mq_customer_session");
    expect(sessionCookie).toBeDefined();
    expect(sessionCookie?.httpOnly).toBe(true);
    expect(sessionCookie?.value).not.toContain("mock-sanctum-token");

    const storageDump = await page.evaluate(() => ({
      local: { ...window.localStorage },
      session: { ...window.sessionStorage },
    }));
    expect(JSON.stringify(storageDump.local)).not.toContain("sanctum");
    expect(JSON.stringify(storageDump.local)).not.toContain("token");
    expect(JSON.stringify(storageDump.session)).not.toContain("sanctum");

    // Request Wasender WhatsApp OTP
    await page.getByLabel("رقم الواتساب (مصر)").fill("01012345678");
    await page.getByRole("button", { name: "إرسال رمز التحقق عبر واتساب" }).click();

    await expect(page.getByText("تم إرسال رمز من 6 أرقام عبر واتساب")).toBeVisible();
    await expect(page.getByText(/^\d{2}s$/)).toBeVisible();

    // Fill 6-digit OTP slots (autoComplete="one-time-code" on slot 0, dir="ltr")
    const firstSlot = page.getByLabel("الرقم 1 من 6");
    await expect(firstSlot).toHaveAttribute("autocomplete", "one-time-code");
    for (let i = 0; i < 6; i += 1) {
      await page.getByLabel(`الرقم ${i + 1} من 6`).fill("0");
    }
    await page.getByRole("button", { name: "تأكيد رمز الواتساب" }).click();
    await expect(page.getByText("رمز التحقق غير صحيح.")).toBeVisible();

    for (let i = 0; i < VALID_OTP.length; i += 1) {
      await page.getByLabel(`الرقم ${i + 1} من 6`).fill(VALID_OTP[i] ?? "");
    }

    await page.getByRole("button", { name: "تأكيد رمز الواتساب" }).click();
    await expect(page.getByText("تم توثيق رقم الواتساب")).toBeVisible();
    await expect(page.getByText("01012345678")).toBeVisible();

    // Bind email
    await page.getByLabel("البريد الإلكتروني (اختياري لاستعادة الحساب)").fill(
      "cairo.tester@example.com",
    );
    await page.getByRole("button", { name: "حفظ البريد الإلكتروني" }).click();
    await expect(page.getByText("تم ربط البريد الإلكتروني")).toBeVisible();
    await expect(page.getByText("cairo.tester@example.com")).toBeVisible();

    // Session endpoint reflects updated user and never exposes token
    const sessionRes = await page.request.get(`${BASE_URL}/api/session`);
    expect(sessionRes.ok()).toBe(true);
    const sessionJson = (await sessionRes.json()) as Record<string, unknown>;
    expect(sessionJson.authenticated).toBe(true);
    expect(sessionJson.token).toBeUndefined();
    expect((sessionJson.user as Record<string, unknown>).phone).toBe("+201012345678");
    expect((sessionJson.user as Record<string, unknown>).email).toBe(
      "cairo.tester@example.com",
    );
  });

  test("login supports safe next=/portal?buy=2 and blocks unsafe next=//evil.com", async ({
    page,
    context,
  }) => {
    await context.clearCookies();
    await page.goto(`${BASE_URL}/login?next=${encodeURIComponent("/portal?buy=2")}`);

    await page.getByLabel("اسم المستخدم").fill("login_tester");
    await page.locator("#login-password").fill("StrongPass123!");
    await page.getByRole("button", { name: "تسجيل الدخول" }).click();

    await expect(page).toHaveURL(`${BASE_URL}/portal?buy=2`, { timeout: 25_000 });

    await context.clearCookies();
    await page.goto(`${BASE_URL}/login?next=${encodeURIComponent("//evil.com")}`);

    await page.getByLabel("اسم المستخدم").fill("login_tester");
    await page.locator("#login-password").fill("StrongPass123!");
    await page.getByRole("button", { name: "تسجيل الدخول" }).click();

    await expect(page).toHaveURL(`${BASE_URL}/portal`, { timeout: 25_000 });
  });

  test("Google OAuth redirect and /auth/google/callback establish HttpOnly session and handle denied OAuth cleanly", async ({
    page,
    context,
  }) => {
    test.setTimeout(60_000);
    await context.clearCookies();
    await page.goto(`${BASE_URL}/auth/google/callback?error=access_denied`);
    await expect(
      page.getByRole("heading", { level: 1, name: "تعذر تسجيل الدخول عبر Google" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "العودة إلى تسجيل الدخول" }),
    ).toBeVisible();

    await page.goto(`${BASE_URL}/login?next=${encodeURIComponent("/packages")}`);

    await page.getByRole("button", { name: "المتابعة باستخدام Google" }).click();

    await expect(page).toHaveURL(`${BASE_URL}/packages`, { timeout: 25_000 });

    const cookies = await context.cookies();
    const sessionCookie = cookies.find((c) => c.name === "mq_customer_session");
    expect(sessionCookie).toBeDefined();
    expect(sessionCookie?.httpOnly).toBe(true);
    expect(sessionCookie?.value).not.toContain("mock-google-sanctum");

    const sessionRes = await page.request.get(`${BASE_URL}/api/session`);
    const sessionJson = (await sessionRes.json()) as Record<string, unknown>;
    expect(sessionJson.authenticated).toBe(true);
    expect((sessionJson.user as Record<string, unknown>).username).toBe("google_cairo");
    expect(sessionJson.token).toBeUndefined();
  });

  test("renders Light + Dark + RTL cleanly with keyboard tabs and zero overflow or console errors", async ({
    page,
    context,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await context.clearCookies();
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(`${BASE_URL}/login`);

    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("html")).toHaveAttribute("lang", "ar");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

    const loginTab = page.getByRole("tab", { name: "تسجيل الدخول" });
    await loginTab.focus();
    await page.keyboard.press("ArrowLeft");
    await expect(page.getByRole("tab", { name: "حساب جديد" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await page.keyboard.press("ArrowRight");
    await expect(loginTab).toHaveAttribute("aria-selected", "true");

    const overflowLight = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflowLight).toBe(false);

    const lightBg = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    );
    await page.getByRole("switch", { name: "الوضع الفاتح" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.locator("html")).toHaveClass(/dark/);

    const darkBg = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    );
    expect(darkBg).not.toBe(lightBg);

    await page.goto(`${BASE_URL}/register`);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    const overflowDark = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(overflowDark).toBe(false);
    expect(errors).toEqual([]);
  });
});
