import { test, expect } from "@playwright/test";
import path from "node:path";

async function loginAs(page, email, password, next = "/admin") {
  await page.goto(`/login?next=${encodeURIComponent(next)}`);
  await page.waitForLoadState("networkidle");
  await page.getByPlaceholder("الإيميل").fill(email);
  await page.getByPlaceholder("الباسورد").fill(password);
  await page.getByRole("button", { name: "تأكيد" }).click();
}

test("مستخدم عادي مبيدخلش الأدمن", async ({ page, request }) => {
  const email = `u${Date.now()}@example.com`;
  await request.post("http://localhost:8000/api/register", {
    headers: { Accept: "application/json" },
    data: { name: "عادي", email, password: "password123" },
  });
  await loginAs(page, email, "password123");
  await expect(page).not.toHaveURL(/admin/);
  await page.goto("/admin/products");
  await expect(page).not.toHaveURL(/admin/);
});

test("تعديل السعر بيظهر في المتجر فورًا", async ({ page, request }) => {
  const list = await (await request.get("http://localhost:8000/api/products")).json();
  const product = list.data[3];

  await page.goto(`/products/${product.slug}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(product.name);

  await loginAs(page, "eslam@example.com", "password123");
  await expect(page).toHaveURL(/\/admin$/, { timeout: 15000 });
  await page.goto(`/admin/products/${product.id}/edit`);
  await page.waitForLoadState("networkidle");
  await page.getByPlaceholder("السعر بالجنيه").fill("123.45");
  await page.getByRole("button", { name: "حفظ" }).click();
  await expect(page).toHaveURL(/admin\/products$/, { timeout: 15000 });

  await page.goto(`/products/${product.slug}`);
  await expect(page.getByText("١٢٣٫٤٥")).toBeVisible();
});

test("إضافة منتج بصورة", async ({ page }) => {
  await loginAs(page, "eslam@example.com", "password123");
  await expect(page).toHaveURL(/\/admin$/, { timeout: 15000 });
  await page.goto("/admin/products/new");
  await page.waitForLoadState("networkidle");
  await page.getByPlaceholder("الاسم").fill("منتج من Playwright");
  await page.locator("select[name=category_id]").selectOption({ index: 1 });
  await page.getByPlaceholder("السعر بالجنيه").fill("50");
  await page.getByPlaceholder("المخزون").fill("7");
  await page.getByPlaceholder("الوصف").fill("وصف المنتج التجريبي");
  await page.locator("input[type=file]").setInputFiles(path.join(process.cwd(), "..", "souq-api", "public", "products", "1.png"));
  await page.getByRole("button", { name: "حفظ" }).click();
  await expect(page).toHaveURL(/admin\/products$/, { timeout: 15000 });
  await expect(page.getByText("منتج من Playwright").first()).toBeVisible();
});

test("Switch بيوقّف المنتج فورًا", async ({ page }) => {
  await loginAs(page, "eslam@example.com", "password123");
  await expect(page).toHaveURL(/\/admin$/, { timeout: 15000 });
  await page.goto("/admin/products");
  await page.waitForLoadState("networkidle");
  const sw = page.getByRole("switch").first();
  await expect(sw).toHaveAttribute("aria-checked", "true");
  await sw.click();
  await expect(sw).toHaveAttribute("aria-checked", "false");
  await page.reload();
  await expect(page.getByRole("switch").first()).toHaveAttribute("aria-checked", "false");
  await page.getByRole("switch").first().click();
});
