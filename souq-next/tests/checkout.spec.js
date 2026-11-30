import { test, expect } from "@playwright/test";

test("اشتري منتج: سلة ودخول وطلب كامل", async ({ page, request }) => {
  const res = await request.get("http://localhost:8000/api/products");
  const product = (await res.json()).data.find((p) => p.stock > 5);

  await page.goto(`/products/${product.slug}`);
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "أضف للسلة" }).click();
  await expect(page.getByRole("status")).toHaveText("اتضاف للسلة");
  await expect(page.getByTestId("cart-count")).toHaveText("1");

  await page.goto("/cart");
  await expect(page.getByText(product.name)).toBeVisible();
  await page.getByRole("link", { name: "إتمام الشراء" }).click();

  await expect(page).toHaveURL(/login\?next=%2Fcheckout/);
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
  await expect(page.getByText("تم تأكيد طلبك")).toBeVisible();
});

test("next خارجي بيتتجاهل بعد الدخول", async ({ page }) => {
  await page.goto("/login?next=//evil.example");
  await page.waitForLoadState("networkidle");
  await page.getByPlaceholder("الإيميل").fill("eslam@example.com");
  await page.getByPlaceholder("الباسورد").fill("password123");
  await page.getByRole("button", { name: "تأكيد" }).click();
  await expect(page).toHaveURL(/localhost:3000\/orders/);
});

test("checkout من غير دخول بيحوّل للدخول", async ({ page }) => {
  await page.goto("/checkout");
  await expect(page).toHaveURL(/login/);
});
