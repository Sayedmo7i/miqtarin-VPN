import { spawn, type ChildProcess } from "node:child_process";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

const ADMIN_PORT = Number(process.env.PLAYWRIGHT_ADMIN_PORT ?? 3112);
const MOCK_API_PORT = Number(process.env.PLAYWRIGHT_ADMIN_API_PORT ?? 4022);
const ADMIN_BASE_URL =
  process.env.PLAYWRIGHT_ADMIN_URL ??
  (process.env.PLAYWRIGHT_BASE_URL?.includes("admin.")
    ? process.env.PLAYWRIGHT_BASE_URL
    : `http://admin.localhost:${ADMIN_PORT}`);
const CUSTOMER_BASE_URL =
  process.env.PLAYWRIGHT_CUSTOMER_URL ?? `http://127.0.0.1:${ADMIN_PORT}`;
const MOCK_API_URL =
  process.env.PLAYWRIGHT_MOCK_API_URL ?? `http://127.0.0.1:${MOCK_API_PORT}`;

async function waitForHealth(url: string, timeoutMs = 60_000): Promise<void> {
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

function killGroup(child: ChildProcess | null) {
  if (!child?.pid) return;
  try {
    process.kill(-child.pid, "SIGTERM");
  } catch {
    child.kill("SIGTERM");
  }
}

async function resetMockApi(request: Page["request"]) {
  await request.post(`${MOCK_API_URL}/__reset`);
}

async function loginAsAdmin(page: Page) {
  await page.goto(`${ADMIN_BASE_URL}/login`);
  await expect(page.getByLabel("اسم المستخدم", { exact: true })).toBeVisible();
  await page.getByLabel("اسم المستخدم", { exact: true }).fill("admin");
  await page.getByLabel("كلمة المرور", { exact: true }).fill("AdminPass123!");
  await page.getByRole("button", { name: "دخول المشرف" }).click();
  await page.waitForURL(`${ADMIN_BASE_URL}/`, { timeout: 25_000 });
  await expect(
    page.getByRole("heading", { name: "لوحة التحكم", level: 1 }),
  ).toBeVisible();
}

test.describe("Isolated Admin Console", () => {
  test.describe.configure({ mode: "serial" });

  let mockApiProcess: ChildProcess | null = null;
  let nextProcess: ChildProcess | null = null;

  test.beforeAll(async ({}, testInfo) => {
    testInfo.setTimeout(90_000);

    let mockUp = false;
    try {
      const probe = await fetch(`${MOCK_API_URL}/health`);
      mockUp = probe.ok;
    } catch {
      mockUp = false;
    }

    const webRoot = path.resolve(process.cwd());

    if (!mockUp && !process.env.PLAYWRIGHT_SKIP_WEBSERVER) {
      mockApiProcess = spawn(
        process.execPath,
        [path.join(webRoot, "tests/e2e/mock-admin-api.mjs")],
        {
          cwd: webRoot,
          detached: true,
          env: {
            ...process.env,
            MOCK_API_PORT: String(MOCK_API_PORT),
          },
          stdio: "pipe",
        },
      );
      await waitForHealth(`${MOCK_API_URL}/health`, 30_000);
    }

    let webUp = false;
    try {
      const probe = await fetch(`${CUSTOMER_BASE_URL}/api/health`);
      webUp = probe.ok;
    } catch {
      webUp = false;
    }

    if (!webUp && !process.env.PLAYWRIGHT_SKIP_WEBSERVER) {
      const nextBin = path.join(webRoot, "node_modules", ".bin", "next");
      nextProcess = spawn(nextBin, ["dev", "--turbopack", "-p", String(ADMIN_PORT)], {
        cwd: webRoot,
        detached: true,
        env: {
          ...process.env,
          NODE_ENV: "development",
          NEXT_DIST_DIR: ".next-e2e-admin",
          API_BASE_URL: MOCK_API_URL,
          SESSION_SECRET: "e2e-test-session-secret-more-than-32-chars",
        },
        stdio: "pipe",
      });
      await waitForHealth(`${CUSTOMER_BASE_URL}/api/health`, 75_000);
      await Promise.all([
        fetch(`${CUSTOMER_BASE_URL}/login`, {
          headers: { "x-mq-host": "admin.vpn.muqtaren.com" },
        }).catch(() => null),
        fetch(`${CUSTOMER_BASE_URL}/`, {
          headers: { "x-mq-host": "admin.vpn.muqtaren.com" },
        }).catch(() => null),
        fetch(`${CUSTOMER_BASE_URL}/recharges`, {
          headers: { "x-mq-host": "admin.vpn.muqtaren.com" },
        }).catch(() => null),
      ]);
    }
  });

  test.afterAll(async () => {
    killGroup(nextProcess);
    killGroup(mockApiProcess);
    await new Promise((r) => setTimeout(r, 400));
  });

  test.beforeEach(async ({ request }) => {
    await resetMockApi(request);
  });

  test("enforces host isolation and fail-closed BFF proxy boundaries", async ({
    request,
  }) => {
    const customerAdminPage = await request.get(`${CUSTOMER_BASE_URL}/admin`);
    expect(customerAdminPage.status()).toBe(404);

    const customerAdminLogin = await request.get(
      `${CUSTOMER_BASE_URL}/admin/login`,
    );
    expect(customerAdminLogin.status()).toBe(404);

    const customerProxy = await request.get(
      `${CUSTOMER_BASE_URL}/api/admin-proxy/dashboard`,
    );
    expect(customerProxy.status()).toBe(404);

    const adminCustomerPortal = await request.get(`${ADMIN_BASE_URL}/portal`);
    expect(adminCustomerPortal.status()).toBe(404);

    const adminCustomerSession = await request.get(
      `${ADMIN_BASE_URL}/api/session`,
    );
    expect(adminCustomerSession.status()).toBe(404);

    const unauthProxy = await request.get(
      `${ADMIN_BASE_URL}/api/admin-proxy/dashboard`,
    );
    expect(unauthProxy.status()).toBe(401);
  });

  test("redirects unauthenticated visitors, rejects invalid/non-admin logins, and authenticates admins", async ({
    page,
  }) => {
    await page.goto(`${ADMIN_BASE_URL}/`);
    await page.waitForURL(`${ADMIN_BASE_URL}/login`);

    await page.getByLabel("اسم المستخدم", { exact: true }).fill("admin");
    await page.getByLabel("كلمة المرور", { exact: true }).fill("wrong-password");
    await page.getByRole("button", { name: "دخول المشرف" }).click();
    await expect(page.locator('[data-slot="alert"]')).toContainText(
      "بيانات الدخول غير صحيحة",
    );

    await page.getByLabel("اسم المستخدم", { exact: true }).fill("customer");
    await page
      .getByLabel("كلمة المرور", { exact: true })
      .fill("CustomerPass123!");
    await page.getByRole("button", { name: "دخول المشرف" }).click();
    await expect(page.locator('[data-slot="alert"]')).toBeVisible();
    await expect(page).toHaveURL(`${ADMIN_BASE_URL}/login`);

    await loginAsAdmin(page);

    const localStorageKeys = await page.evaluate(() =>
      Object.keys(window.localStorage),
    );
    expect(localStorageKeys.join(",")).not.toContain("mock-admin-sanctum-token");

    await expect(page.getByText("شحن معلّق")).toBeVisible();
    await expect(page.getByText("أخطاء مزامنة Marzban").first()).toBeVisible();
    await expect(page.getByText("cairo_user1")).toBeVisible();

    await page.getByRole("button", { name: /خروج/ }).click();
    await page.waitForURL(`${ADMIN_BASE_URL}/login`);

    const afterLogoutProxy = await page.request.get(
      `${ADMIN_BASE_URL}/api/admin-proxy/dashboard`,
    );
    expect(afterLogoutProxy.status()).toBe(401);
  });

  test("manages recharges queue with approve, reject validation, and status tabs", async ({
    page,
  }) => {
    await loginAsAdmin(page);

    await page.getByRole("link", { name: "طلبات الشحن" }).click();
    await page.waitForURL(`${ADMIN_BASE_URL}/recharges`);
    await expect(page.getByText("cairo_user1")).toBeVisible();
    await expect(page.getByText("alex_user2")).toBeVisible();

    await page.getByRole("button", { name: "فحص" }).first().click();
    await expect(page.getByText("فحص طلب الشحن")).toBeVisible();

    await page.getByLabel(/سبب الرفض/).fill("لا");
    await page.getByRole("button", { name: "رفض الطلب" }).click();
    await expect(page.locator('[data-slot="alert"]')).toContainText("3 أحرف");

    await page.getByLabel(/سبب الرفض/).fill("لم يصل تحويل مطابق");
    await page.getByRole("button", { name: "رفض الطلب" }).click();
    await expect(page.getByRole("dialog")).toContainText("مرفوض");

    await page.keyboard.press("Escape");
    await expect(page.locator('[data-slot="alert"]')).toContainText(
      "تم رفض الطلب #101",
    );
    await expect(page.getByText("alex_user2")).toBeVisible();

    await page.getByRole("button", { name: "فحص" }).first().click();
    await page
      .getByRole("button", { name: "اعتماد وشحن المحفظة" })
      .click();
    await expect(page.getByRole("dialog")).toContainText("معتمد");
    await page.keyboard.press("Escape");
    await expect(page.locator('[data-slot="alert"]')).toContainText(
      "تم اعتماد الطلب #102",
    );

    await page.getByRole("tab", { name: "الكل" }).click();
    await expect(page.getByText("giza_user3")).toBeVisible();
    await expect(page.getByText("alex_user2")).toBeVisible();
  });

  test("performs CRUD for packages and releases with strict validation", async ({
    page,
  }) => {
    await loginAsAdmin(page);

    await page.getByRole("link", { name: "الباقات", exact: true }).click();
    await page.waitForURL(`${ADMIN_BASE_URL}/packages`);
    await expect(page.getByText("باقة التصفح")).toBeVisible();

    await page.getByRole("button", { name: "باقة جديدة" }).click();
    await page.getByLabel("اسم الباقة").fill("باقة المحترفين");
    await page.getByLabel("السعر (EGP)").fill("249");
    await page.getByRole("button", { name: "إنشاء الباقة" }).click();
    await expect(page.locator('[data-slot="alert"]')).toContainText("باقة المحترفين");
    await expect(page.getByText("باقة المحترفين", { exact: true })).toBeVisible();

    await page.getByRole("button", { name: "تعديل" }).last().click();
    await page.getByLabel("السعر (EGP)").fill("279");
    await page.getByRole("button", { name: "حفظ التعديلات" }).click();
    await expect(page.getByText("279 EGP")).toBeVisible();

    await page.getByRole("button", { name: "حذف" }).last().click();
    await page.getByRole("button", { name: "تأكيد الحذف" }).click();
    await expect(page.locator('[data-slot="alert"]')).toContainText("تم حذف الباقة");

    await page.getByRole("link", { name: "إصدارات التطبيق" }).click();
    await page.waitForURL(`${ADMIN_BASE_URL}/releases`);
    await expect(page.getByText("v1.4.2")).toBeVisible();

    await page.getByRole("button", { name: "إصدار جديد" }).click();
    await page.getByLabel("رقم الإصدار").fill("2.4.0");
    await page
      .getByLabel(/رابط التحميل الأساسي/)
      .fill("http://insecure.example/app.apk");
    await page.getByRole("button", { name: "نشر الإصدار" }).click();
    await expect(page.locator('[data-slot="alert"]')).toContainText("https://");

    await page
      .getByLabel(/رابط التحميل الأساسي/)
      .fill("https://cdn.muqtaren.com/releases/muqtaren-2.4.0.apk");
    await page.getByLabel(/بصمة SHA-256/).fill("bad-hash");
    await page.getByRole("button", { name: "نشر الإصدار" }).click();
    await expect(page.locator('[data-slot="alert"]')).toContainText("64");

    await page.getByLabel(/بصمة SHA-256/).fill("b".repeat(64));
    await page.getByRole("button", { name: "نشر الإصدار" }).click();
    await expect(page.getByText("v2.4.0")).toBeVisible();

    await page.getByRole("button", { name: "حذف" }).first().click();
    await page.getByRole("button", { name: "تأكيد الحذف" }).click();
    await expect(page.locator('[data-slot="alert"]')).toContainText("تم حذف إصدار");
  });

  test("renders SMS logs, searchable accounts, panel sync, and mobile dark theme cleanly", async ({
    page,
  }) => {
    await loginAsAdmin(page);

    await page.getByRole("link", { name: "سجل SMS" }).click();
    await page.waitForURL(`${ADMIN_BASE_URL}/sms-logs`);
    await expect(page.getByText("VF-Cash")).toBeVisible();

    await page.getByRole("link", { name: "حسابات العملاء" }).click();
    await page.waitForURL(`${ADMIN_BASE_URL}/accounts`);
    await page.getByLabel("بحث في حسابات العملاء").fill("alex_user2");
    await page.getByRole("button", { name: "بحث" }).click();
    await expect(page).toHaveURL(/q=alex_user2/);
    await expect(page.getByText("alex2@example.com")).toBeVisible();
    await expect(page.getByText("cairo_user1")).toHaveCount(0);

    await page.getByRole("link", { name: "مزامنة Marzban" }).click();
    await page.waitForURL(`${ADMIN_BASE_URL}/panel-sync`);
    await expect(page.getByText("mq_alex_22")).toBeVisible();

    await page.getByRole("switch").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`${ADMIN_BASE_URL}/panel-sync`);
    await expect(page.getByText("mq_alex_22")).toBeVisible();
    const horizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(horizontalOverflow).toBeLessThanOrEqual(1);
  });
});
