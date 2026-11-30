import { test, expect } from "@playwright/test";
import { execSync } from "node:child_process";
import path from "node:path";

const API = path.resolve("../hekayatna-api");
const IMG = "/tmp/cover.png";

async function login(page) {
  await page.goto("/login");
  await page.waitForLoadState("load");
  await page.getByLabel("الإيميل").fill("eslam@example.com");
  await page.getByLabel("الباسورد").fill("password123");
  await page.getByRole("button", { name: "دخول" }).click();
  await expect(page).toHaveURL(/localhost:3100\/$/);
}

test("كتابة، حفظ تلقائي، tags، صورة، نشر، ظهور في الرئيسية، XSS", async ({ page }) => {
  const title = `مقال اختبار ${Date.now()}`;
  await login(page);
  await page.goto("/dashboard/write");
  await page.waitForLoadState("load");

  await page.getByLabel("العنوان").fill(title);
  const editor = page.locator(".ProseMirror");
  await editor.click();
  await page.getByRole("button", { name: "عنوان كبير" }).click();
  await page.keyboard.type("عنوان فرعي أول");
  await page.keyboard.press("Enter");
  await page.keyboard.type("فقرة عادية فيها كلام. ");
  // XSS: نص script مكتوب حرفيًا
  await page.keyboard.type("<script>window.__xss=1</script><img src=x onerror=window.__xss=2>");
  await page.keyboard.press("Enter");

  // رابط javascript: لازم يترفض
  page.once("dialog", (d) => d.accept("javascript:alert(1)"));
  await page.getByRole("button", { name: "رابط" }).click();
  await expect(page.getByText("الرابط لازم يبدأ بـ http")).toBeVisible();

  // صورة
  await page.getByTestId("editor-image-input").setInputFiles(IMG);
  await expect(editor.locator("img")).toBeVisible();

  // tags: تنظيف وحد أقصى
  const tagInput = page.getByLabel("الـ tags");
  for (const t of ["Next.js!", "React", "react", "اختبار"]) {
    await tagInput.fill(t);
    await tagInput.press("Enter");
  }
  await expect(page.getByText("3 من 5")).toBeVisible();
  await expect(page.getByRole("button", { name: "شيل nextjs" })).toBeVisible();

  // الحفظ التلقائي
  const status = page.getByTestId("save-status");
  await expect(status).toHaveText("تغييرات غير محفوظة");
  await expect(status).toHaveText("تم الحفظ", { timeout: 8000 });
  await expect(page).toHaveURL(/write\?id=\d+/);
  await page.goto("/dashboard/posts");
  await expect(page.getByText(title)).toBeVisible();
  await page.getByRole("link", { name: "تعديل" }).first().click();
  await expect(page.getByLabel("العنوان")).toHaveValue(title);
  await expect(page.locator(".ProseMirror img")).toBeVisible();

  // نشر
  await page.waitForLoadState("load");
  await page.getByRole("button", { name: "نشر", exact: true }).click();
  await expect(page).toHaveURL(/\/posts\//);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  await expect(page.getByRole("heading", { level: 2, name: "عنوان فرعي أول" })).toBeVisible();
  await expect(page.getByText("<script>window.__xss=1</script>", { exact: false })).toBeVisible();
  expect(await page.evaluate(() => window.__xss)).toBeUndefined();
  await expect(page.locator("article script, article img[onerror]")).toHaveCount(0);
  await expect(page.locator("article .prose img")).toBeVisible();
  const postUrl = page.url();

  // الرئيسية بعد الإبطال
  await page.goto("/");
  await expect(page.getByRole("heading", { name: title }).first()).toBeVisible();

  // فتحه برابطه مباشرة وفي صفحة الـ tag
  await page.goto(postUrl);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(title);
  await page.goto("/tags/nextjs");
  await expect(page.getByRole("heading", { name: title })).toBeVisible();
});

test("جدولة مقال والأمر المجدول ينشره", async ({ page }) => {
  test.setTimeout(150_000);
  const title = `مقال مجدول ${Date.now()}`;
  await login(page);
  await page.goto("/dashboard/write");
  await page.waitForLoadState("load");
  await page.getByLabel("العنوان").fill(title);
  await page.locator(".ProseMirror").click();
  await page.keyboard.type("نص مقال مجدول للنشر بعد دقيقة.");

  const at = new Date(Date.now() + 70_000);
  const pad = (n) => String(n).padStart(2, "0");
  await page.getByLabel("وقت النشر").fill(`${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}T${pad(at.getHours())}:${pad(at.getMinutes())}`);
  await page.getByRole("button", { name: "جدولة" }).click();
  await expect(page).toHaveURL(/dashboard\/posts/);
  await expect(page.getByRole("listitem").filter({ hasText: title }).getByText("مجدول", { exact: true })).toBeVisible();

  // قبل الوقت: مش في الرئيسية
  await page.goto("/");
  await expect(page.getByRole("heading", { name: title })).toHaveCount(0);

  const due = new Date(at); due.setSeconds(0, 0); // الـ input بيقص الثواني
  await page.waitForTimeout(Math.max(0, due.getTime() - Date.now()) + 3000);
  const out = execSync("/home/sandbox/bin/php artisan posts:publish-scheduled", { cwd: API }).toString();
  expect(out).toContain("published 1");
  await page.goto("/");
  await expect(page.getByRole("heading", { name: title }).first()).toBeVisible();
});

test("revalidate بدون السر مرفوض", async ({ request }) => {
  const bad = await request.post("/api/revalidate", { data: { tags: ["feed"] } });
  expect(bad.status()).toBe(403);
  const ok = await request.post("/api/revalidate", { headers: { "x-revalidate-secret": "dev-revalidate-secret" }, data: { tags: ["feed"] } });
  expect(ok.status()).toBe(200);
});

test("رفع ملف كبير أو غير صورة بيترفض والزائر ممنوع", async ({ page, request }) => {
  const anon = await request.post("/api/upload", { multipart: { file: { name: "a.png", mimeType: "image/png", buffer: Buffer.from("x") } } });
  expect(anon.status()).toBe(401);
  await login(page);
  const big = await page.request.post("/api/upload", { multipart: { file: { name: "a.png", mimeType: "image/png", buffer: Buffer.alloc(2_200_000) } } });
  expect(big.status()).toBe(413);
  const bad = await page.request.post("/api/upload", { multipart: { file: { name: "a.pdf", mimeType: "application/pdf", buffer: Buffer.from("x") } } });
  expect(bad.status()).toBe(415);
});
