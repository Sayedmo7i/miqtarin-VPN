import { expect, test, type Page } from "@playwright/test";

const themes = ["light", "dark"] as const;
const viewports = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
] as const;

async function openLanding(page: Page, theme: "light" | "dark", width: number, height: number) {
  const baseURL = test.info().project.use.baseURL ?? "http://127.0.0.1:3100";
  await page.context().addCookies([
    { name: "mq_theme", value: theme, url: baseURL },
  ]);
  await page.addInitScript((value) => {
    window.localStorage.setItem("mq-theme", value);
  }, theme);
  await page.setViewportSize({ width, height });
  await page.goto("/");
}

async function expectNoHorizontalOverflow(page: Page) {
  const extra = await page.evaluate(() => {
    const root = document.documentElement;
    return root.scrollWidth - root.clientWidth;
  });
  expect(extra).toBeLessThanOrEqual(1);
}

for (const theme of themes) {
  for (const viewport of viewports) {
    test(`landing ${theme} ${viewport.name} shows the claim, CTAs, and tunnel`, async ({ page }) => {
      await openLanding(page, theme, viewport.width, viewport.height);

      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      const intro = page.getByRole("region", { name: "المقدمة" });
      await expect(intro.getByRole("heading", { level: 1 })).toContainText("اتصال مشفّر");
      const subscribe = intro.getByRole("link", { name: "اشترك الآن" });
      const download = intro.getByRole("link", { name: "حمّل التطبيق" });
      const tunnel = page.getByRole("region", { name: "محاكي النفق" });
      await expect(subscribe).toBeVisible();
      await expect(download).toBeVisible();
      await expect(tunnel).toBeVisible();
      await expect(subscribe).toHaveAttribute("href", "/packages");
      await expect(download).toHaveAttribute("href", "/download");

      for (const locator of [subscribe, download, tunnel]) {
        const box = await locator.boundingBox();
        expect(box).not.toBeNull();
        expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height + 1);
      }

      await expectNoHorizontalOverflow(page);

      const packages = page.getByRole("region", { name: "الباقات" });
      await expect(
        packages
          .getByText("تعذّر الاتصال بقائمة الباقات")
          .or(packages.getByRole("list", { name: "الباقات المنشورة" }))
          .or(packages.getByText("لا توجد باقات منشورة حالياً")),
      ).toBeVisible();

      const downloads = page.getByRole("region", { name: "التحميل السريع" });
      await expect(downloads.getByRole("list", { name: "روابط التحميل" }).getByRole("link")).toHaveCount(3);
    });
  }
}

test("tunnel switch moves from disconnected to connected", async ({ page }) => {
  await openLanding(page, "light", 1440, 900);
  const tunnel = page.getByRole("region", { name: "محاكي النفق" });
  const toggle = tunnel.getByRole("switch", { name: "جرّب الاتصال" });

  await expect(tunnel).toHaveAttribute("data-phase", "disconnected");
  await expect(toggle).toHaveAttribute("aria-checked", "false");
  await toggle.click();
  await expect(tunnel).toHaveAttribute("data-phase", "connected");
  await expect(toggle).toHaveAttribute("aria-checked", "true");
  await expect(tunnel.getByText("متصل", { exact: true })).toBeVisible();
});

test("reduced motion keeps the tunnel on a static diagram", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openLanding(page, "dark", 1440, 900);
  await page.waitForLoadState("networkidle");
  const tunnel = page.getByRole("region", { name: "محاكي النفق" });
  await expect(tunnel).toHaveAttribute("data-motion", "static", { timeout: 15_000 });

  await tunnel.getByRole("switch", { name: "جرّب الاتصال" }).click();
  await expect(tunnel).toHaveAttribute("data-phase", "connected");
  await expect(tunnel).toHaveAttribute("data-motion", "static");
  await expectNoHorizontalOverflow(page);
});
