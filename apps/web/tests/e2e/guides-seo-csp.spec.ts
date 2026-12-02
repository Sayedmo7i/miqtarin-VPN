import { spawn, type ChildProcess } from "node:child_process";
import path from "node:path";
import { expect, test } from "@playwright/test";

const PORT = Number(process.env.PLAYWRIGHT_GUIDES_PORT ?? 3114);
const BASE_URL = `http://127.0.0.1:${PORT}`;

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

test.describe("Guides, Technical SEO, and CSP End-to-End", () => {
  let nextProcess: ChildProcess | null = null;

  test.beforeAll(async ({}, testInfo) => {
    testInfo.setTimeout(90_000);
    const webDir = path.resolve(__dirname, "../..");
    const nextBin = path.join(webDir, "node_modules", ".bin", "next");
    nextProcess = spawn(
      nextBin,
      ["dev", "--turbopack", "--port", String(PORT)],
      {
        cwd: webDir,
        detached: true,
        env: {
          ...process.env,
          NODE_ENV: "development",
          NEXT_DIST_DIR: ".next-e2e-guides",
          NEXT_PUBLIC_SITE_URL: "https://vpn.muqtaren.com",
          SESSION_SECRET: "e2e-guides-session-secret-more-than-32-chars",
        },
        stdio: "pipe",
      },
    );

    await waitForHealth(`${BASE_URL}/api/health`, 75_000);
    await Promise.all([
      fetch(`${BASE_URL}/guides`).catch(() => null),
      fetch(`${BASE_URL}/guides/vodafone-instapay`).catch(() => null),
      fetch(`${BASE_URL}/guides/export-profile-ios`).catch(() => null),
      fetch(`${BASE_URL}/guides/verify-download`).catch(() => null),
      fetch(`${BASE_URL}/guides/faq`).catch(() => null),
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
  });

  test("serves robots.txt, sitemap.xml, Open Graph metadata, and strict security headers", async ({
    request,
  }) => {
    const guidesRes = await request.get(`${BASE_URL}/guides`);
    expect(guidesRes.status()).toBe(200);
    expect(guidesRes.headers()["content-security-policy"]).toContain(
      "default-src 'self'",
    );
    expect(guidesRes.headers()["content-security-policy"]).toContain("nonce-");
    expect(guidesRes.headers()["x-frame-options"]).toBe("DENY");
    expect(guidesRes.headers()["x-content-type-options"]).toBe("nosniff");
    expect(guidesRes.headers()["referrer-policy"]).toBe(
      "strict-origin-when-cross-origin",
    );
    expect(guidesRes.headers()["x-robots-tag"]).toBeUndefined();

    const guidesHtml = await guidesRes.text();
    expect(guidesHtml).toContain("/assets/brand/logo-horizontal.png");

    const portalRes = await request.get(`${BASE_URL}/portal`, {
      maxRedirects: 0,
    });
    expect(portalRes.headers()["x-robots-tag"]).toBe("noindex, nofollow");

    const sitemapRes = await request.get(`${BASE_URL}/sitemap.xml`);
    expect(sitemapRes.status()).toBe(200);
    const sitemapXml = await sitemapRes.text();
    expect(sitemapXml).toContain("https://vpn.muqtaren.com/guides");
    expect(sitemapXml).toContain(
      "https://vpn.muqtaren.com/guides/vodafone-instapay",
    );
    expect(sitemapXml).toContain(
      "https://vpn.muqtaren.com/guides/export-profile-ios",
    );
    expect(sitemapXml).toContain(
      "https://vpn.muqtaren.com/guides/verify-download",
    );
    expect(sitemapXml).toContain("https://vpn.muqtaren.com/guides/faq");
    expect(sitemapXml).not.toContain("/portal");
    expect(sitemapXml).not.toContain("/admin");

    const customerRobotsRes = await request.get(`${BASE_URL}/robots.txt`);
    expect(customerRobotsRes.status()).toBe(200);
    const customerRobots = await customerRobotsRes.text();
    expect(customerRobots).toContain("Disallow: /portal");
    expect(customerRobots).toContain(
      "Sitemap: https://vpn.muqtaren.com/sitemap.xml",
    );

    const adminRobotsRes = await request.get(`${BASE_URL}/robots.txt`, {
      headers: { "x-mq-host": "admin.vpn.muqtaren.com" },
    });
    expect(adminRobotsRes.status()).toBe(200);
    const adminRobots = await adminRobotsRes.text();
    expect(adminRobots).toContain("Disallow: /");
    expect(adminRobots).not.toContain("Sitemap:");
  });

  test("renders interactive device filter, all 4 guide pages, FAQ accordion, and SHA-256 copy with zero CSP violations", async ({
    page,
    context,
  }) => {
    test.setTimeout(60_000);
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const cspViolations: string[] = [];
    const pageErrors: string[] = [];

    page.on("pageerror", (err) => pageErrors.push(err.message));
    await page.addInitScript(() => {
      const store: string[] = [];
      (window as unknown as { __mqCspViolations?: string[] }).__mqCspViolations =
        store;
      document.addEventListener("securitypolicyviolation", (event) => {
        store.push(`${event.violatedDirective}:${event.blockedURI}`);
      });
    });

    // Desktop RTL Light: /guides device filter
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${BASE_URL}/guides`);
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(
      page.getByRole("heading", { level: 1, name: "الأدلة العملية خطوة بخطوة" }),
    ).toBeVisible();

    const filterGroup = page.getByRole("group", { name: "جهازك إيه؟" });
    await filterGroup.getByRole("button", { name: "iOS" }).click();
    await expect(
      page.getByRole("link", {
        name: /استيراد ملف التصدير \(iOS \/ NetMod\)/,
      }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", {
        name: /التحقق من ملفات التحميل الرسمية/,
      }),
    ).toHaveCount(0);

    await filterGroup.getByRole("button", { name: "الكل" }).click();
    await expect(page.getByRole("link", { name: "اقرأ الدليل" })).toHaveCount(4);

    // Navigate to Vodafone / InstaPay guide + check progressbar & overflow
    await page.goto(`${BASE_URL}/guides/vodafone-instapay`);
    await expect(page.getByRole("progressbar")).toBeVisible();
    await expect(
      page.getByRole("heading", { level: 1 }),
    ).toContainText("فودافون كاش");
    const overflowVodafone = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflowVodafone).toBeLessThanOrEqual(1);

    // Navigate to iOS / NetMod Export Profile guide
    await page.goto(`${BASE_URL}/guides/export-profile-ios`);
    await expect(
      page.getByText("concurrent_connection_limit"),
    ).toBeVisible();
    await expect(
      page.locator("#ios-netmod-apps").getByText("v2raytun", { exact: true }),
    ).toBeVisible();

    // Navigate to Verify Download guide & test CopyButton
    await page.goto(`${BASE_URL}/guides/verify-download`);
    const copyButtons = page.getByRole("button", { name: "نسخ الأمر" });
    await expect(copyButtons.first()).toBeVisible();
    await copyButtons.first().click();
    await expect(page.getByRole("button", { name: "تم النسخ" }).first()).toBeVisible();

    // Navigate to FAQ on Mobile RTL Dark & test accordion + category tabs
    await page.setViewportSize({ width: 390, height: 844 });
    await context.addCookies([
      { name: "mq_theme", value: "dark", url: BASE_URL },
    ]);
    await page.goto(`${BASE_URL}/guides/faq`);
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    const securityTab = page
      .getByRole("group", { name: "تصنيف الأسئلة الشائعة" })
      .getByRole("button", { name: "الأمان والتحقق" });
    await securityTab.click();
    await expect(
      page.getByRole("button", {
        name: /ليه مهم أتحقق من بصمة SHA-256/,
      }),
    ).toHaveAttribute("aria-expanded", "true");

    const overflowMobile = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflowMobile).toBeLessThanOrEqual(1);

    const browserViolations = await page.evaluate(
      () =>
        (window as unknown as { __mqCspViolations?: string[] })
          .__mqCspViolations ?? [],
    );
    cspViolations.push(...browserViolations);
    expect(cspViolations).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
});
