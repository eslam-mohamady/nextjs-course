import { test, expect } from "@playwright/test";

test("المستخدم يفتح مقال", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "المدونة", exact: true }).click();
  await expect(page).toHaveURL(/blog/);
  await page.locator("article a, main a[href^='/blog/']").first().click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("dashboard من غير دخول بيحوّل لـ login", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/login/);
});

test("الدخول بيوصّل للـ dashboard", async ({ page }) => {
  await page.goto("/login");
  await page.getByPlaceholder("الإيميل").fill("eslam@example.com");
  await page.getByPlaceholder("الباسورد").fill("password123");
  await page.getByRole("button", { name: "دخول" }).click();
  await expect(page).toHaveURL(/dashboard/);
  await expect(page.getByText("أهلاً Eslam")).toBeVisible();
});

test("المستخدم يضيف تعليق", async ({ page }) => {
  await page.goto("/blog");
  await page.locator("a[href^='/blog/']").first().click();
  await page.waitForLoadState("networkidle");
  const text = "تعليق من Playwright " + Date.now();
  await page.getByRole("textbox").fill(text);
  await page.getByRole("button", { name: "إرسال" }).click();
  await expect(page.getByText(text)).toBeVisible();
});
