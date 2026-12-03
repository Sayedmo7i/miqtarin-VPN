import { expect, test } from "@playwright/test";

const ANDROID_SHA = "ab12cd34".repeat(8);
const APK_URL = "https://cdn.muqtaren.com/releases/muqtaren-1.4.2.apk";

test.describe("download center", () => {
  test.use({ permissions: ["clipboard-read", "clipboard-write"] });

  test("shows the live releases, copies the checksum, and withholds unsafe links", async ({ page }) => {
    const dialogs: string[] = [];
    page.on("dialog", (dialog) => {
      dialogs.push(dialog.message());
    });

    await page.goto("/download");

    await expect(page.getByRole("heading", { level: 1, name: "مركز تحميل مُقْتَرِن" })).toBeVisible();
    await expect(page.getByRole("tab", { name: "ويندوز" })).toHaveAttribute("aria-selected", "true");

    await page.getByRole("tab", { name: "أندرويد" }).click();
    await expect(page.getByRole("heading", { level: 2, name: "أندرويد 1.4.2" })).toBeVisible();
    await expect(page.getByText("50.0 MB")).toBeVisible();
    await expect(page.getByText("<script>alert(1)</script>")).toBeVisible();
    expect(dialogs).toEqual([]);
    await expect(page.locator("main script")).toHaveCount(0);
    await expect(page.locator('a[href^="http:"]')).toHaveCount(0);
    await expect(page.getByText("تم حجب رابط المرآة لأنه ليس HTTPS.")).toBeVisible();
    await expect(page.getByRole("link", { name: "تنزيل APK الإصدار 1.4.2" })).toHaveAttribute("href", APK_URL);
    await expect(page.getByRole("img", { name: "رمز QR لتنزيل ملف Android" })).toBeVisible();
    await expect(page.getByText('certutil -hashfile "muqtaren-1.4.2.apk" SHA256')).toBeVisible();
    await expect(page.getByText('sha256sum "muqtaren-1.4.2.apk"')).toBeVisible();
    await expect(page.getByText("الإصدار 1.4.1")).toBeVisible();

    await page.getByRole("button", { name: "نسخ البصمة" }).click();
    await expect(page.getByRole("button", { name: "تم نسخ البصمة" })).toBeVisible();
    await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toBe(ANDROID_SHA);

    await page.getByRole("tab", { name: "ويندوز" }).click();
    await expect(page.getByRole("heading", { level: 2, name: "ويندوز 2.3.0" })).toBeVisible();
    await expect(page.getByRole("link", { name: "تنزيل Windows الإصدار 2.3.0" })).toHaveAttribute(
      "href",
      "https://cdn.muqtaren.com/releases/muqtaren-2.3.0.exe",
    );
    await expect(page.getByRole("link", { name: "المرآة" })).toHaveAttribute(
      "href",
      "https://github.com/Sayedmo7i/miqtarin-VPN/releases/download/v2.3.0/muqtaren-2.3.0.exe",
    );

    await page.getByRole("tab", { name: "iOS" }).click();
    await expect(page.getByRole("link", { name: "فتح v2raytun في App Store" })).toHaveAttribute(
      "href",
      "https://apps.apple.com/app/v2raytun/id6476628951",
    );
    await expect(page.getByRole("link", { name: "فتح Streisand في App Store" })).toHaveAttribute(
      "href",
      "https://apps.apple.com/app/streisand/id6450534064",
    );
    await expect(page.getByRole("link", { name: "الانتقال إلى تصدير الملف في بوابة العميل" })).toHaveAttribute(
      "href",
      "/portal",
    );
    await expect(page.getByRole("heading", { level: 2, name: "دليل iOS 2026.11" })).toBeVisible();
    await expect(page.getByText("vless://")).toHaveCount(0);
  });

  test("switches between light and dark", async ({ page }) => {
    await page.goto("/download");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    const light = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    await page.getByRole("switch", { name: "الوضع الفاتح" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.locator("html")).toHaveClass(/dark/);
    const dark = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(dark).not.toBe(light);
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  test("keeps the hash still and does not arm the download ring", async ({ page }) => {
    await page.goto("/download");
    await page.getByRole("tab", { name: "أندرويد" }).click();
    const hash = page.locator("[data-decrypt]");
    await expect(hash).toHaveText(ANDROID_SHA);
    await expect(hash).toHaveAttribute("data-decrypt", "still");
    await page.locator(".mq-download-ring").dispatchEvent("pointerdown");
    await expect(page.locator(".mq-download-ring")).not.toHaveClass(/is-armed/);
  });
});

test.describe("phone user agent", () => {
  test.use({
    userAgent:
      "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36",
  });

  test("opens Android and hides the desktop QR", async ({ page }) => {
    await page.goto("/download");
    await expect(page.getByRole("tab", { name: "أندرويد" })).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("img", { name: "رمز QR لتنزيل ملف Android" })).toHaveCount(0);
  });
});

test.describe("iphone user agent", () => {
  test.use({
    userAgent:
      "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",
  });

  test("opens the iOS tab", async ({ page }) => {
    await page.goto("/download");
    await expect(page.getByRole("tab", { name: "iOS" })).toHaveAttribute("aria-selected", "true");
    await expect(page.getByRole("link", { name: "فتح Streisand في App Store" })).toBeVisible();
  });
});

test("empty catalog does not invent a release", async ({ page }) => {
  await page.goto("/download?catalog=empty");
  await expect(page.getByText("لا يوجد إصدار منشور لهذه المنصة.")).toBeVisible();
  await expect(page.getByRole("link", { name: /تنزيل/ })).toHaveCount(0);
  await page.getByRole("tab", { name: "iOS" }).click();
  await expect(page.getByRole("link", { name: "فتح Streisand في App Store" })).toBeVisible();
  await expect(page.getByText("لا يوجد دليل منشور من لوحة الإصدارات.")).toBeVisible();
});
