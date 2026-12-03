import http from "node:http";
import { spawn, type ChildProcess } from "node:child_process";
import path from "node:path";
import { expect, test } from "@playwright/test";

const PORT = Number(process.env.PLAYWRIGHT_PORT ?? 3113);
const API_PORT = Number(process.env.PLAYWRIGHT_API_PORT ?? 4023);
const BASE_URL = process.env.PLAYWRIGHT_BASE_URL ?? `http://127.0.0.1:${PORT}`;

interface MockPackage {
  id: number;
  name: string;
  description: string;
  traffic_quota_gb: number;
  duration_days: number;
  concurrent_connection_limit: number;
  price_egp: number;
  profile_sni: string;
  profile_security: string;
}

interface MockRecharge {
  id: number;
  amount_egp: number;
  transfer_name: string;
  gateway_code: string;
  status: "pending" | "approved" | "rejected";
  payment_intent_id: string | null;
  processed_at: string | null;
  created_at: string;
}

interface MockEntitlement {
  id: number;
  package_id: number;
  package_name: string;
  status: "active" | "queued" | "exhausted" | "expired";
  starts_at: string | null;
  ends_at: string | null;
  duration_days: number;
  traffic_quota_gb: number;
  traffic_used_gb: number;
  traffic_exhausted: boolean;
  queue_position: number | null;
}

function readJsonBody(
  req: http.IncomingMessage,
): Promise<Record<string, unknown>> {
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

const PACKAGES: MockPackage[] = [
  {
    id: 1,
    name: "باقة البداية",
    description: "مناسبة للتصفح اليومي وجهاز واحد.",
    traffic_quota_gb: 50,
    duration_days: 30,
    concurrent_connection_limit: 2,
    price_egp: 40,
    profile_sni: "www.google.com",
    profile_security: "reality",
  },
  {
    id: 2,
    name: "باقة العائلة بلس",
    description: "سعة كبيرة لعدة أجهزة مع سرعة ثابتة.",
    traffic_quota_gb: 200,
    duration_days: 30,
    concurrent_connection_limit: 5,
    price_egp: 150,
    profile_sni: "www.google.com",
    profile_security: "reality",
  },
];

const GATEWAYS = [
  {
    id: 1,
    name: "فودافون كاش الرئيسي",
    code: "vodafone_cash",
    gateway_code: "vodafone_cash:1",
    phone: "01012345678",
    instapay_username: null,
    account_holder: "MUQTAREN Tech",
    account_identifier: null,
    bank_type: null,
    notes: "حوّل المبلغ من محفظتك بنفس الرقم المسجل.",
  },
  {
    id: 2,
    name: "إنستاباي بنك مصر",
    code: "instapay",
    gateway_code: "instapay:2",
    phone: null,
    instapay_username: "muqtaren@instapay",
    account_holder: "MUQTAREN Digital",
    account_identifier: "IPN-9988",
    bank_type: "banque_misr",
    notes: "استخدم عنوان إنستاباي للتحويل الفوري.",
  },
];

test.describe("Customer Web Portal (/portal)", () => {
  test.describe.configure({ mode: "serial" });

  let apiServer: http.Server | null = null;
  let nextProcess: ChildProcess | null = null;

  const state = {
    balanceEgp: 50,
    recharges: [] as MockRecharge[],
    entitlements: [] as MockEntitlement[],
    nextRechargeId: 10,
    nextEntitlementId: 20,
    activeTokens: new Set<string>(),
  };

  function resetState() {
    state.balanceEgp = 50;
    state.recharges = [];
    state.entitlements = [];
    state.nextRechargeId = 10;
    state.nextEntitlementId = 20;
    state.activeTokens = new Set(["portal-e2e-token"]);
  }

  test.beforeAll(async ({}, testInfo) => {
    testInfo.setTimeout(90_000);
    resetState();

    const portalUser = {
      id: 7,
      username: "cairo_portal",
      email: "cairo@example.com",
      phone: "+201012345678",
      phone_local: "01012345678",
      phone_verified_at: "2026-12-01T10:00:00Z",
      created_at: "2026-12-01T10:00:00Z",
    };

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

      if (req.method === "POST" && pathname === "/api/login") {
        const body = await readJsonBody(req);
        if (
          body.username === "cairo_portal" &&
          body.password === "StrongPass123!"
        ) {
          const token = "portal-e2e-token";
          state.activeTokens.add(token);
          return sendJson(200, { user: portalUser, token });
        }
        return sendJson(422, { message: "بيانات الدخول غير صحيحة." });
      }

      if (req.method === "POST" && pathname === "/api/logout") {
        const auth = req.headers.authorization ?? "";
        const tok = auth.startsWith("Bearer ") ? auth.slice(7).trim() : "";
        if (tok) state.activeTokens.delete(tok);
        return sendJson(200, { message: "Logged out." });
      }

      const authHeader = req.headers.authorization ?? "";
      const token = authHeader.startsWith("Bearer ")
        ? authHeader.slice(7).trim()
        : "";
      if (!token || !state.activeTokens.has(token)) {
        return sendJson(401, { message: "Unauthenticated." });
      }

      if (req.method === "GET" && pathname === "/api/me") {
        return sendJson(200, { user: portalUser });
      }

      if (req.method === "GET" && pathname === "/api/wallet") {
        return sendJson(200, {
          wallet: { balance_egp: state.balanceEgp, currency: "EGP" },
        });
      }

      if (req.method === "GET" && pathname === "/api/packages") {
        return sendJson(200, { data: PACKAGES });
      }

      if (req.method === "GET" && pathname === "/api/payment-gateways") {
        return sendJson(200, { data: GATEWAYS });
      }

      if (req.method === "GET" && pathname === "/api/recharges") {
        return sendJson(200, { data: state.recharges });
      }

      if (req.method === "POST" && pathname === "/api/recharges") {
        const body = await readJsonBody(req);
        const amount = Number(body.amount);
        const gatewayCode = String(body.gateway_code ?? "");
        const senderDetail = String(body.sender_detail ?? "");
        if (!Number.isInteger(amount) || amount < 1 || !/^01\d{9}$/.test(senderDetail)) {
          return sendJson(422, {
            message: "بيانات الشحن غير مكتملة.",
            errors: {
              sender_detail: [
                "Sender detail must be an Egyptian mobile number (01xxxxxxxxx).",
              ],
            },
          });
        }

        const autoApproved = gatewayCode === "vodafone_cash:1" && amount >= 200;
        const recharge: MockRecharge = {
          id: state.nextRechargeId++,
          amount_egp: amount,
          transfer_name: senderDetail,
          gateway_code: gatewayCode,
          status: autoApproved ? "approved" : "pending",
          payment_intent_id: autoApproved ? "VF-998877" : null,
          processed_at: autoApproved ? new Date().toISOString() : null,
          created_at: new Date().toISOString(),
        };
        if (autoApproved) {
          state.balanceEgp += amount;
        }
        state.recharges = [recharge, ...state.recharges];
        return sendJson(201, { recharge, auto_approved: autoApproved });
      }

      if (req.method === "POST" && pathname === "/api/store/purchase") {
        const body = await readJsonBody(req);
        const pkgId = Number(body.package_id);
        const pkg = PACKAGES.find((item) => item.id === pkgId);
        if (!pkg) {
          return sendJson(422, { message: "Package not found." });
        }
        if (state.balanceEgp < pkg.price_egp) {
          return sendJson(422, {
            message: `Insufficient wallet balance: requested ${pkg.price_egp} EGP, available ${state.balanceEgp} EGP.`,
          });
        }

        state.balanceEgp -= pkg.price_egp;
        const hasActive = state.entitlements.some((e) => e.status === "active");
        const queuedCount = state.entitlements.filter(
          (e) => e.status === "queued",
        ).length;
        const now = new Date();
        const endsAt = new Date(
          now.getTime() + pkg.duration_days * 24 * 60 * 60 * 1000,
        );

        const entitlement: MockEntitlement = hasActive
          ? {
              id: state.nextEntitlementId++,
              package_id: pkg.id,
              package_name: pkg.name,
              status: "queued",
              starts_at: null,
              ends_at: null,
              duration_days: pkg.duration_days,
              traffic_quota_gb: pkg.traffic_quota_gb,
              traffic_used_gb: 0,
              traffic_exhausted: false,
              queue_position: queuedCount + 1,
            }
          : {
              id: state.nextEntitlementId++,
              package_id: pkg.id,
              package_name: pkg.name,
              status: "active",
              starts_at: now.toISOString(),
              ends_at: endsAt.toISOString(),
              duration_days: pkg.duration_days,
              traffic_quota_gb: pkg.traffic_quota_gb,
              traffic_used_gb: 25,
              traffic_exhausted: false,
              queue_position: null,
            };

        state.entitlements = [...state.entitlements, entitlement];
        return sendJson(201, { entitlement });
      }

      if (req.method === "GET" && pathname === "/api/entitlements") {
        return sendJson(200, { data: state.entitlements });
      }

      if (req.method === "GET" && pathname === "/api/export-profile") {
        const active = state.entitlements.find((e) => e.status === "active");
        if (!active) {
          return sendJson(404, {
            message: "No active entitlement found for export.",
          });
        }
        return sendJson(200, {
          export_profile:
            "vless://550e8400-e29b-41d4-a716-446655440000@vpn.example.invalid:443?encryption=none&security=reality&type=tcp&sni=www.google.com#MUQTAREN-Family",
          format: "vless",
        });
      }

      return sendJson(404, { message: "Not found" });
    });

    await new Promise<void>((resolve) => {
      apiServer!.listen(API_PORT, "127.0.0.1", () => resolve());
    });

    const webRoot = path.resolve(process.cwd());
    const nextBin = path.join(webRoot, "node_modules", ".bin", "next");
    nextProcess = spawn(nextBin, ["dev", "--turbopack", "-p", String(PORT)], {
      cwd: webRoot,
      detached: true,
      env: {
        ...process.env,
        NODE_ENV: "development",
        NEXT_DIST_DIR: ".next-e2e-portal",
        API_BASE_URL: `http://127.0.0.1:${API_PORT}`,
        SESSION_SECRET: "e2e-portal-session-secret-more-than-32-chars",
      },
      stdio: "pipe",
    });

    await waitForHealth(`${BASE_URL}/api/health`, 75_000);
    await Promise.all([
      fetch(`${BASE_URL}/login`).catch(() => null),
      fetch(`${BASE_URL}/portal`).catch(() => null),
    ]);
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

  test("unauthenticated /portal and /portal?buy=2 redirect cleanly to /login with next param", async ({
    page,
    context,
  }) => {
    await context.clearCookies();

    await page.goto(`${BASE_URL}/portal`);
    await page.waitForURL(`${BASE_URL}/login?next=/portal`, { timeout: 20_000 });
    expect(page.url()).toBe(`${BASE_URL}/login?next=/portal`);

    await page.goto(`${BASE_URL}/portal?buy=2`);
    await page.waitForURL(`${BASE_URL}/login?next=%2Fportal%3Fbuy%3D2`, {
      timeout: 20_000,
    });
    expect(page.url()).toBe(`${BASE_URL}/login?next=%2Fportal%3Fbuy%3D2`);
  });

  test("full customer portal journey: ?buy=2 shortfall -> recharge -> purchase -> queue -> export profile QR/copy -> logout", async ({
    page,
    context,
  }) => {
    resetState();
    await context.clearCookies();
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);

    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => {
      pageErrors.push(err.message);
    });

    await page.goto(`${BASE_URL}/portal?buy=2`);
    await page.waitForURL(`${BASE_URL}/login?next=%2Fportal%3Fbuy%3D2`, {
      timeout: 20_000,
    });

    await page.getByLabel("اسم المستخدم").fill("cairo_portal");
    await page.locator("#login-password").fill("StrongPass123!");
    await page.getByRole("button", { name: "تسجيل الدخول" }).click();

    await page.waitForURL(`${BASE_URL}/portal?buy=2`, { timeout: 20_000 });
    await expect(page.getByTestId("portal-user-badge")).toContainText(
      "@cairo_portal",
    );

    // ?buy=2 automatically opens Purchase Confirmation modal for package 2 (150 EGP vs 50 EGP wallet)
    await expect(
      page.getByRole("heading", { name: /تأكيد شراء باقة العائلة بلس/ }),
    ).toBeVisible();
    await expect(page.getByText("رصيد المحفظة غير كافٍ")).toBeVisible();

    // Direct shortfall CTA opens Recharge Drawer prefilled with 100 EGP
    const shortfallBtn = page.getByRole("button", {
      name: /اشحن المحفظة بالمبلغ الناقص \(100 ج\.م\)/,
    });
    await expect(shortfallBtn).toBeVisible();
    await shortfallBtn.click();

    await expect(
      page.getByRole("heading", { name: "شحن المحفظة" }),
    ).toBeVisible();
    await expect(page.locator("#recharge-amount")).toHaveValue("100");

    // Select Vodafone Cash, choose quick-chip 200, enter Egyptian phone and submit (auto-approved)
    await page.getByRole("radio", { name: /فودافون كاش الرئيسي/ }).click();
    await page.getByRole("button", { name: /^200\s*ج\.م$/ }).click();
    await page.locator("#recharge-sender-detail").fill("01012345678");
    await page.getByRole("button", { name: "إرسال طلب الشحن" }).click();

    await expect(
      page.getByText(/تم اعتماد شحن 200 ج\.م وإضافته إلى محفظتك فوراً/),
    ).toBeVisible();
    await page.getByRole("button", { name: "إغلاق" }).last().click();

    // Wallet now has 250 EGP and recharge appears in history with معتمد
    await expect(page.getByText("معتمد").first()).toBeVisible();

    // Also submit a pending InstaPay recharge to verify pending pill
    await page.getByRole("button", { name: "شحن المحفظة" }).click();
    await page.getByRole("radio", { name: /إنستاباي بنك مصر/ }).click();
    await expect(page.getByText("muqtaren@instapay")).toBeVisible();
    await page.getByRole("button", { name: /^100\s*ج\.م$/ }).click();
    await page.getByRole("button", { name: "إرسال طلب الشحن" }).click();
    await expect(page.getByText(/وهو قيد المراجعة الآن/)).toBeVisible();
    await page.getByRole("button", { name: "إغلاق" }).last().click();
    await expect(page.getByText("قيد المراجعة").first()).toBeVisible();

    // Empty entitlements state before first purchase
    await expect(
      page.getByText("لا توجد باقات نشطة بعد — تصفح المتجر"),
    ).toBeVisible();

    // Buy Package 2 (150 EGP) -> HoldToConfirm
    await page
      .locator('[data-portal-package-id="2"]')
      .getByRole("button", { name: "شراء الباقة" })
      .click();
    await expect(
      page.getByRole("heading", { name: /تأكيد شراء باقة العائلة بلس/ }),
    ).toBeVisible();
    await page.getByRole("button", { name: "أو تأكيد سريع بنقرة واحدة" }).click();

    // Active entitlement + TideProgress quota gauge + StepTrack appear
    await expect(page.getByText("نشطة الآن").first()).toBeVisible();
    await expect(
      page.getByRole("progressbar", { name: "سعة البيانات المتبقية" }),
    ).toHaveAttribute("aria-valuenow", "175");

    // Buy Package 1 (40 EGP) -> Queued in StepTrack
    await page
      .locator('[data-portal-package-id="1"]')
      .getByRole("button", { name: "شراء الباقة" })
      .click();
    await expect(page.getByText(/ستُضاف هذه الباقة إلى طابور الانتظار/)).toBeVisible();
    await page.getByRole("button", { name: "أو تأكيد سريع بنقرة واحدة" }).click();
    await expect(page.getByText("في الطابور #1")).toBeVisible();

    // Export Profile Card: masked by default -> Show -> Copy -> QR Modal
    const uriDisplay = page.getByTestId("vless-uri-display");
    await expect(uriDisplay).toContainText("••••••••");
    await expect(uriDisplay).not.toContainText("550e8400-e29b-41d4-a716-446655440000");

    await page.getByRole("button", { name: "إظهار الرابط" }).click();
    await expect(uriDisplay).toContainText(
      "vless://550e8400-e29b-41d4-a716-446655440000@vpn.example.invalid:443",
    );

    await page.getByRole("button", { name: "نسخ رابط VLESS" }).click();
    await expect(page.getByRole("button", { name: "تم النسخ" })).toBeVisible();

    await page.getByRole("button", { name: "عرض رمز QR" }).click();
    const qrImg = page.getByRole("img", { name: "رمز QR لملف VLESS" });
    await expect(qrImg).toBeVisible();
    const qrSrc = await qrImg.getAttribute("src");
    expect(qrSrc).toMatch(/^data:image\/png;base64,/);
    const qrWrapperClass = await qrImg.locator("..").getAttribute("class");
    expect(qrWrapperClass).toContain("bg-white");
    await page.getByRole("button", { name: "إغلاق" }).last().click();

    // Verify no Sanctum token leaked into localStorage/sessionStorage
    const storageDump = await page.evaluate(() => ({
      local: { ...window.localStorage },
      session: { ...window.sessionStorage },
    }));
    expect(JSON.stringify(storageDump)).not.toContain("portal-e2e-token");

    // Logout redirects to /login and clears session
    await page.getByRole("button", { name: "تسجيل الخروج" }).click();
    await page.waitForURL(`${BASE_URL}/login`, { timeout: 20_000 });
    await page.goto(`${BASE_URL}/portal`);
    await page.waitForURL(`${BASE_URL}/login?next=/portal`, { timeout: 20_000 });

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);
  });

  test("mobile 375px Dark Obsidian RTL has zero horizontal overflow, zero console/page errors, and honors prefers-reduced-motion", async ({
    browser,
  }) => {
    resetState();
    state.balanceEgp = 300;

    const context = await browser.newContext({
      viewport: { width: 375, height: 812 },
      colorScheme: "dark",
      reducedMotion: "reduce",
    });
    await context.addCookies([
      { name: "mq_theme", value: "dark", url: BASE_URL },
    ]);
    const page = await context.newPage();
    await page.addInitScript(() => {
      window.localStorage.setItem("mq-theme", "dark");
    });

    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => {
      pageErrors.push(err.message);
    });

    await page.goto(`${BASE_URL}/login?next=/portal`);
    await page.waitForLoadState("networkidle");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    const usernameInput = page.getByLabel("اسم المستخدم");
    await usernameInput.fill("cairo_portal");
    await expect(usernameInput).toHaveValue("cairo_portal");
    await page.locator("#login-password").fill("StrongPass123!");
    await page.getByRole("button", { name: "تسجيل الدخول" }).click();
    await page.waitForURL(`${BASE_URL}/portal`, { timeout: 20_000 });

    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.getByTestId("portal-user-badge")).toBeVisible();

    // Under prefers-reduced-motion: reduce, HoldToConfirm renders single-click "تأكيد الشراء الآن"
    await page
      .locator('[data-portal-package-id="1"]')
      .getByRole("button", { name: "شراء الباقة" })
      .click();
    const instantBtn = page.getByRole("button", { name: "تأكيد الشراء الآن" });
    await expect(instantBtn).toBeVisible();
    await instantBtn.click();

    await expect(page.getByText("نشطة الآن").first()).toBeVisible();
    await expect(page.getByTestId("vless-uri-display")).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);

    // Check Recharge drawer at 375px mobile width too
    await page.getByRole("button", { name: "شحن المحفظة" }).click();
    await expect(
      page.getByRole("heading", { name: "شحن المحفظة" }),
    ).toBeVisible();
    const drawerOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(drawerOverflow).toBeLessThanOrEqual(0);

    expect(consoleErrors).toEqual([]);
    expect(pageErrors).toEqual([]);

    await context.close();
  });
});
