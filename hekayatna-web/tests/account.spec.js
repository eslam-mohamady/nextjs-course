import { test, expect } from "@playwright/test";
import fs from "node:fs";

const LOG = "../hekayatna-api/storage/logs/laravel.log";

// رابط التأكيد من لوج Laravel (MAIL_MAILER=log). بنجيب آخر رابط اتبعت.
function lastVerifyLink(email) {
  const text = fs.readFileSync(LOG, "utf8");
  const parts = text.split("Message-ID").filter((p) => p.includes(email) || p.includes(encodeURIComponent(email)));
  const links = [...text.matchAll(/http:\/\/localhost:8000\/api\/v1\/email\/verify\/[^\s"<>]+/g)].map((m) => m[0].replace(/&amp;/g, "&").replace(/=3D/g, "=").replace(/=\r?\n/g, ""));
  return links.at(-1);
}

test("تسجيل، تأكيد، دخول، تعديل بروفايل، متابعة", async ({ page, request }) => {
  const email = `t${Date.now()}@example.com`;

  await page.goto("/register");
  await page.waitForLoadState("load");
  await page.getByLabel("الاسم").fill("Test User");
  await page.getByLabel("الإيميل").fill(email);
  await page.getByLabel("الباسورد").fill("password123");
  await page.getByRole("button", { name: "سجّل" }).click();
  await expect(page).toHaveURL(/verify-email/);
  await expect(page.getByText(email)).toBeVisible();

  // لسه مأكدش: الداشبورد مش متاحة لصفحات requireVerified، لكن الجلسة شغالة
  const link = lastVerifyLink(email);
  expect(link).toBeTruthy();
  await page.goto(link);
  await expect(page).toHaveURL(/login\?verified=1|\/$/);

  // الجلسة لسه موجودة فالـ proxy بيحوّل /login للرئيسية. نخرج ونرجع ندخل.
  await page.goto("/");
  await page.getByRole("button", { name: "خروج" }).click();
  await expect(page).toHaveURL(/login/);
  await page.waitForLoadState("load");
  await page.getByLabel("الإيميل").fill(email);
  await page.getByLabel("الباسورد").fill("password123");
  await page.getByRole("button", { name: "دخول" }).click();
  await expect(page).toHaveURL(/localhost:3100\/$/);

  // تعديل البروفايل
  await page.goto("/dashboard/settings");
  await page.waitForLoadState("load");
  await page.getByLabel("النبذة").fill("كاتب تجريبي من Playwright");
  await page.getByRole("button", { name: "احفظ" }).click();
  await expect(page).toHaveURL(/\/u\/test_user/);
  await expect(page.getByText("كاتب تجريبي من Playwright")).toBeVisible();

  // متابعة كاتب والعداد
  const authors = await (await request.get("http://localhost:8000/api/v1/authors/popular")).json();
  const author = authors.data[0];
  await page.goto(`/u/${author.username}`);
  const counter = page.getByTestId("followers-count");
  await expect(counter).toBeVisible();
  const before = parseInt(await counter.innerText());
  await page.waitForLoadState("load");
  await page.getByRole("button", { name: "تابع" }).click();
  await expect(counter).toHaveText(`${before + 1} متابع`);
  await expect(page.getByRole("button", { name: "بتتابعه" })).toBeVisible();
  await page.reload();
  await expect(page.getByTestId("followers-count")).toHaveText(`${before + 1} متابع`);
  await page.getByRole("button", { name: "بتتابعه" }).click();
  await expect(page.getByTestId("followers-count")).toHaveText(`${before} متابع`);
});

test("زائر على /dashboard يتحوّل للدخول مع next", async ({ page }) => {
  await page.goto("/dashboard/following");
  await expect(page).toHaveURL(/login\?next=%2Fdashboard%2Ffollowing/);
});

test("open redirect بيتتجاهل", async ({ page }) => {
  await page.goto("/login?next=//evil.example");
  await page.waitForLoadState("load");
  await page.getByLabel("الإيميل").fill("eslam@example.com");
  await page.getByLabel("الباسورد").fill("password123");
  await page.getByRole("button", { name: "دخول" }).click();
  await expect(page).toHaveURL(/localhost:3100\/$/);
});

test("خطأ دخول موحّد وحمل المزيد", async ({ page }) => {
  await page.goto("/login");
  await page.waitForLoadState("load");
  await page.getByLabel("الإيميل").fill("ghost@example.com");
  await page.getByLabel("الباسورد").fill("password123");
  await page.getByRole("button", { name: "دخول" }).click();
  await expect(page.getByText("بيانات الدخول غلط")).toBeVisible();

  await page.getByLabel("الإيميل").fill("eslam@example.com");
  await page.getByLabel("الباسورد").fill("password123");
  await page.getByRole("button", { name: "دخول" }).click();
  await expect(page).toHaveURL(/localhost:3100\/$/);
  await page.goto("/dashboard/following");
  const list = page.getByTestId("following-list");
  await expect(list).toBeVisible();
  const n = await list.locator("h3").count();
  expect(n).toBe(10);
  await page.waitForLoadState("load");
  await page.getByRole("button", { name: "حمّل المزيد" }).click();
  await expect(list.locator("h3")).not.toHaveCount(10);
});
