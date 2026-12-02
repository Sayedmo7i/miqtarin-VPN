import { expect, test, type BrowserContext } from "@playwright/test";
import {
  createSessionPayload,
  CUSTOMER_COOKIE_NAME,
  encryptSession,
} from "../../lib/session";

async function setTheme(
  context: BrowserContext,
  theme: "light" | "dark",
  baseURL: string,
) {
  await context.addCookies([{ name: "mq_theme", value: theme, url: baseURL }]);
}

test.beforeEach(async ({ context, baseURL }) => {
  await setTheme(context, "light", baseURL ?? "http://127.0.0.1:3100");
});

test("lists active packages in Arabic RTL with EGP prices", async ({ page }) => {
  await page.goto("/packages");

  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(page.getByRole("heading", { name: "باقات الاتصال" })).toBeVisible();
  await expect(page.getByText(/لما تشتري الباقة/)).toBeVisible();
  await expect(page.getByText(/طابور الاستحقاق/)).toBeVisible();

  for (const name of ["باقة تصفح", "باقة يومية", "باقة عائلية", "باقة العمل"]) {
    await expect(page.getByRole("article", { name })).toBeVisible();
  }

  await expect(page.getByRole("columnheader", { name: "البيانات" })).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "المدة" })).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "الاتصالات المتزامنة" })).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "السعر" })).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "الاتصال من التطبيق" })).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "تصدير ملف التعريف" })).toBeVisible();

  const browse = page.getByRole("article", { name: "باقة تصفح" });
  await expect(browse.getByText("ج.م").first()).toBeVisible();
  await expect(page.getByRole("link", { name: "حمّل التطبيق" })).toHaveAttribute("href", "/download");
});

test("device stepper highlights packages that cover the count", async ({ page }) => {
  await page.goto("/packages");

  const browse = page.getByRole("article", { name: "باقة تصفح" });
  const family = page.getByRole("article", { name: "باقة عائلية" });
  await expect(browse).toHaveAttribute("data-match", "true");
  await expect(family).toHaveAttribute("data-match", "true");

  const increase = page.getByRole("button", { name: "زود عدد الأجهزة" });
  await increase.click();
  await increase.click();

  await expect(page.getByRole("spinbutton", { name: "عدد الأجهزة المتزامنة" })).toHaveAttribute(
    "aria-valuenow",
    "3",
  );
  await expect(browse).toHaveAttribute("data-match", "false");
  await expect(page.getByRole("article", { name: "باقة يومية" })).toHaveAttribute(
    "data-match",
    "false",
  );
  await expect(family).toHaveAttribute("data-match", "true");
  await expect(page.getByRole("article", { name: "باقة العمل" })).toHaveAttribute(
    "data-match",
    "true",
  );
  await expect(page.getByText(/الباقة الأنسب لهذا الاختيار هي باقة عائلية/)).toBeVisible();
});

test("usage and device filters narrow the catalog and the plan picker marks a card", async ({
  page,
}) => {
  await page.goto("/packages");

  await page.getByRole("tab", { name: "باقات صغيرة" }).click();
  await expect(page.getByRole("article", { name: "باقة تصفح" })).toBeVisible();
  await expect(page.getByRole("article", { name: "باقة عائلية" })).toHaveCount(0);
  await expect(page.getByRole("article", { name: "باقة العمل" })).toHaveCount(0);

  await page.getByRole("tab", { name: "الكل" }).click();
  await page.getByRole("tab", { name: "3-5 أجهزة" }).click();
  await expect(page.getByRole("article", { name: "باقة عائلية" })).toBeVisible();
  await expect(page.getByRole("article", { name: "باقة تصفح" })).toHaveCount(0);

  await page.getByRole("tab", { name: "كل الأجهزة" }).click();
  await page.getByRole("radio", { name: "باقة العمل" }).click();
  await expect(page.getByRole("article", { name: "باقة العمل" })).toHaveAttribute(
    "data-featured",
    "true",
  );
});

test("visitor purchase links go through login and keep the buy path", async ({
  page,
  baseURL,
}) => {
  await page.goto("/packages");
  const card = page.getByRole("article", { name: "باقة تصفح" });
  const buy = card.getByRole("link", { name: "اشترِ الآن" });
  const config = card.getByRole("link", { name: "احصل على الكونفج" });
  const href = await buy.getAttribute("href");
  expect(href).toBeTruthy();
  const url = new URL(href!, baseURL);
  expect(url.pathname).toBe("/login");
  expect(url.searchParams.get("next")).toBe("/portal?buy=1");
  await expect(config).toHaveAttribute("href", href!);
});

test("signed-in purchase links open the portal buy path", async ({
  page,
  context,
  baseURL,
}) => {
  const origin = baseURL ?? "http://127.0.0.1:3100";
  const sealed = await encryptSession(
    createSessionPayload("customer", "test-token", {
      id: 7,
      username: "sara",
    }),
  );
  await context.addCookies([
    { name: CUSTOMER_COOKIE_NAME, value: sealed, url: origin },
    { name: "mq_theme", value: "light", url: origin },
  ]);
  await page.goto("/packages");
  await expect(
    page.getByRole("article", { name: "باقة تصفح" }).getByRole("link", { name: "اشترِ الآن" }),
  ).toHaveAttribute("href", "/portal?buy=1");
});

test("empty and error catalogs explain what to do next", async ({ page }) => {
  await page.goto("/packages?fixture=empty");
  await expect(page.getByText("مفيش باقات مفعّلة دلوقتي")).toBeVisible();
  await expect(
    page.getByRole("status").getByRole("link", { name: "حمّل التطبيق" }),
  ).toHaveAttribute("href", "/download");

  await page.goto("/packages?fixture=error");
  await expect(page.getByRole("heading", { name: "تعذّر جلب الباقات" })).toBeVisible();
  await expect(page.getByRole("link", { name: "حدّث الصفحة" })).toHaveAttribute(
    "href",
    "/packages",
  );
});

test("dark theme keeps the catalog readable", async ({ page, context, baseURL }) => {
  await setTheme(context, "dark", baseURL ?? "http://127.0.0.1:3100");
  await page.goto("/packages");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("html")).toHaveClass(/dark/);
  await expect(page.getByRole("article", { name: "باقة عائلية" })).toBeVisible();
  await expect(page.getByRole("columnheader", { name: "السعر" })).toBeVisible();
});

test("reduced motion still updates the highlight", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/packages", { waitUntil: "networkidle" });
  const gigabytes = page.getByRole("spinbutton", { name: "الاستهلاك في الشهر" });
  const increaseGb = page.getByRole("button", { name: "زود الجيجا" });
  await increaseGb.click();
  await expect(gigabytes).toHaveAttribute("aria-valuenow", "100");
  await increaseGb.click();
  await expect(gigabytes).toHaveAttribute("aria-valuenow", "150");
  await expect(page.getByRole("article", { name: "باقة تصفح" })).toHaveAttribute(
    "data-match",
    "false",
  );
  await expect(page.getByRole("article", { name: "باقة عائلية" })).toHaveAttribute(
    "data-match",
    "true",
  );
});
