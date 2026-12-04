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
    test(`landing ${theme} ${viewport.name} shows scroll-cinema claim and dual CTAs`, async ({
      page,
    }) => {
      await openLanding(page, theme, viewport.width, viewport.height);

      await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
      const opening = page.getByRole("region", { name: "الافتتاح" });
      await expect(opening.getByRole("heading", { level: 1 })).toContainText("اتصال");
      await expect(opening.getByRole("heading", { level: 1 })).toContainText("بضغطة");
      await expect(opening.getByText("كونفج")).toBeVisible();

      const bar = page.locator(".cinema-bar");
      await expect(bar.getByRole("link", { name: "مُقْتَرِن VPN" })).toBeVisible();
      await expect(bar.getByRole("button")).toBeVisible();

      const subscribe = opening.getByRole("link", { name: "اشترك الآن" });
      const download = opening.getByRole("link", { name: "حمّل التطبيق" });
      await expect(subscribe).toBeVisible();
      await expect(download).toBeVisible();
      await expect(subscribe).toHaveAttribute("href", "#chapter-packages");
      await expect(download).toHaveAttribute("href", "#chapter-download");

      for (const locator of [subscribe, download]) {
        const box = await locator.boundingBox();
        expect(box).not.toBeNull();
        expect(box!.y + box!.height).toBeLessThanOrEqual(viewport.height + 1);
      }

      await expectNoHorizontalOverflow(page);

      const packages = page.locator("#chapter-packages");
      await expect(packages.getByRole("heading", { level: 2 })).toContainText("باق");
      await expect(
        packages
          .getByText("تعذّر")
          .or(packages.getByRole("radiogroup", { name: "الباقات المنشورة" }))
          .or(packages.getByText("لا توجد باقات")),
      ).toBeVisible();

      const downloads = page.locator("#chapter-download");
      await expect(downloads.getByRole("heading", { level: 2 })).toBeVisible();
    });
  }
}

test("signal chapter shows payment marks and plain Arabic steps", async ({ page }) => {
  await openLanding(page, "dark", 1440, 900);
  const signal = page.locator("#chapter-signal");
  await signal.scrollIntoViewIfNeeded();
  await expect(signal.getByRole("heading", { level: 2 })).toContainText("أربع خطوات");
  await expect(signal.getByRole("img", { name: "فودافون كاش" })).toBeVisible();
  await expect(signal.getByRole("img", { name: "إنستاباي" })).toBeVisible();
  await expect(page.getByText("VLESS")).toHaveCount(0);
});

test("morph chapter tells before/after connect story", async ({ page }) => {
  await openLanding(page, "light", 1440, 900);
  const morph = page.locator("#chapter-morph");
  await morph.scrollIntoViewIfNeeded();
  await expect(morph.getByRole("heading", { level: 2 })).toContainText("من فوضى اللصق");
  await expect(morph.getByText("قبل")).toBeVisible();
  await expect(morph.getByText("بعد")).toBeVisible();
});

test("reduced motion keeps opening CTAs usable", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openLanding(page, "dark", 1440, 900);
  await page.waitForLoadState("networkidle");
  const opening = page.getByRole("region", { name: "الافتتاح" });
  await expect(opening.getByRole("link", { name: "حمّل التطبيق" })).toBeVisible();
  await expect(opening.getByRole("link", { name: "اشترك الآن" })).toBeVisible();
  await expectNoHorizontalOverflow(page);
});
