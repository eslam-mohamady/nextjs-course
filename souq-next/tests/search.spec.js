import { test, expect } from "@playwright/test";

const cards = (page) => page.locator("main article h2");

test("البحث بيحدّث الـ URL ويعرض نتايج مطابقة", async ({ page }) => {
  await page.goto("/products");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("بحث").fill("سماعة");
  await expect(page).toHaveURL(/q=%D8%B3%D9%85%D8%A7%D8%B9%D8%A9/);
  await expect(cards(page).first()).toContainText("سماعة");
  const names = await cards(page).allInnerTexts();
  expect(names.length).toBeGreaterThan(0);
});

test("حالة فاضية برسالة", async ({ page }) => {
  await page.goto("/products?q=zzzzzz");
  await expect(page.getByTestId("empty")).toContainText("مفيش نتايج");
});

test("فلتر السعر والترتيب، والرابط بيتفتح بنفس النتايج", async ({ page, context }) => {
  await page.goto("/products");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("السعر إلى").fill("3000");
  await page.getByLabel("الترتيب").selectOption("price_asc");
  await page.getByRole("button", { name: "تطبيق" }).click();
  await expect(page).toHaveURL(/max=3000/);
  await expect(page).toHaveURL(/sort=price_asc/);

  const tab = await context.newPage();
  await tab.goto(page.url());
  await expect(cards(tab).first()).toBeVisible();
  const same = await cards(tab).allInnerTexts();
  expect(same.length).toBeGreaterThan(0);
  await expect(cards(page)).toHaveText(same);

  await page.getByRole("link", { name: "مسح الفلاتر" }).click();
  await expect(page).toHaveURL(/\/products$/);
});

test("الـ q بيتحافظ عليه لما تغيّر فلتر", async ({ page }) => {
  await page.goto("/products?q=%D8%B3%D9%85%D8%A7%D8%B9%D8%A9");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("الترتيب").selectOption("price_desc");
  await page.getByRole("button", { name: "تطبيق" }).click();
  await expect(page).toHaveURL(/q=/);
  await expect(page).toHaveURL(/sort=price_desc/);
});

test("رحلة كاملة: بحث، فلتر، منتج، سلة، دخول، طلب، /orders", async ({ page }) => {
  await page.goto("/products");
  await page.waitForLoadState("networkidle");
  await page.getByLabel("بحث").fill("سماعة");
  await expect(page).toHaveURL(/q=/);
  await expect(cards(page).first()).toContainText("سماعة");
  await page.locator("main article").first().getByRole("link", { name: "اعرف أكتر" }).click();
  await expect(page).toHaveURL(/\/products\/.+/);
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "أضف للسلة" }).click();
  await expect(page.getByTestId("cart-count")).toHaveText("1");
  await page.goto("/cart");
  await page.getByRole("link", { name: "إتمام الشراء" }).click();
  await page.waitForLoadState("networkidle");
  await page.getByPlaceholder("الإيميل").fill("eslam@example.com");
  await page.getByPlaceholder("الباسورد").fill("password123");
  await page.getByRole("button", { name: "تأكيد" }).click();
  await expect(page).toHaveURL(/\/checkout$/, { timeout: 15000 });
  await page.waitForLoadState("networkidle");
  await page.getByPlaceholder("الاسم").fill("إسلام");
  await page.getByPlaceholder("الموبايل").fill("01012345678");
  await page.getByPlaceholder("المدينة").fill("القاهرة");
  await page.getByPlaceholder("العنوان").fill("شارع التحرير 1");
  await page.getByRole("button", { name: "تأكيد الطلب" }).click();
  await expect(page).toHaveURL(/orders\/\d+\?placed=1/);
  const id = page.url().match(/orders\/(\d+)/)[1];
  await page.goto("/orders");
  await expect(page.locator(`a[href="/orders/${id}"]`).first()).toBeVisible();
});

test("الهيدرز الأمنية والـ cookie", async ({ page, request }) => {
  const res = await request.get("/");
  const h = res.headers();
  expect(h["x-content-type-options"]).toBe("nosniff");
  expect(h["x-frame-options"]).toBe("DENY");
  expect(h["referrer-policy"]).toBe("strict-origin-when-cross-origin");

  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  await page.getByPlaceholder("الإيميل").fill("eslam@example.com");
  await page.getByPlaceholder("الباسورد").fill("password123");
  await page.getByRole("button", { name: "تأكيد" }).click();
  await expect(page).toHaveURL(/orders|admin|\/$/, { timeout: 15000 });
  const cookie = (await page.context().cookies()).find((c) => c.name === "token");
  expect(cookie.httpOnly).toBe(true);
  expect(cookie.secure).toBe(true);
  expect(cookie.sameSite).toBe("Lax");
});
