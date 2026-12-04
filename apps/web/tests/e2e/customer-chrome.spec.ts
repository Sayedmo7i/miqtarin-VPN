import { expect, test } from "@playwright/test";

const CHROME_ROUTES = ["/packages", "/download", "/guides", "/guides/faq", "/login"] as const;

for (const route of CHROME_ROUTES) {
  test(`${route} wears the shared customer chrome on a phone`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(route);

    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    const header = page.getByRole("banner");
    await expect(header.getByRole("link", { name: "الصفحة الرئيسية — مُقْتَرِن VPN" })).toBeVisible();
    await expect(header.getByRole("switch")).toBeVisible();

    const footer = page.getByRole("contentinfo");
    await expect(footer.getByRole("img", { name: "فودافون كاش" })).toBeVisible();
    await expect(footer.getByRole("img", { name: "إنستاباي" })).toBeVisible();

    for (const chrome of [header, footer]) {
      await expect(chrome).not.toContainText("VLESS");
      await expect(chrome).not.toContainText("SHA");
    }

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(1);
  });
}

test("header stays on screen after scrolling a long page", async ({ page }) => {
  await page.goto("/guides");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(page.getByRole("contentinfo")).toBeInViewport();
  await expect(page.getByRole("banner").getByRole("link", { name: "الصفحة الرئيسية — مُقْتَرِن VPN" })).toBeInViewport();
});

test("unknown customer path shows the branded 404 inside the chrome", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "الصفحة غير متاحة" })).toBeVisible();
  await expect(page.getByRole("banner")).toBeVisible();
  await expect(page.getByRole("link", { name: "شوف الباقات" })).toHaveAttribute("href", "/packages");
});

test("unknown admin path keeps the 404 free of customer navigation", async ({ page }) => {
  await page.setExtraHTTPHeaders({ "x-mq-host": "admin.vpn.muqtaren.com" });
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1, name: "الصفحة غير متاحة" })).toBeVisible();
  await expect(page.getByRole("banner")).toHaveCount(0);
  await expect(page.getByRole("link", { name: "شوف الباقات" })).toHaveCount(0);
});
