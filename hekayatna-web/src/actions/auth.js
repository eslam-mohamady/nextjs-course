"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { ApiError, fetchApi } from "@/lib/api";
import { clearSession, getToken, setSession } from "@/lib/session";
import { safeNext } from "@/lib/safe-next";

const email = z.string().email("الإيميل مش صحيح");
const password = z.string().min(8, "الباسورد 8 حروف على الأقل");

const loginSchema = z.object({ email, password });
const registerSchema = z.object({
  name: z.string().trim().min(2, "الاسم قصير").max(60, "الاسم طويل"),
  email,
  password,
});

export async function registerAction(prev, formData) {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };

  try {
    const json = await fetchApi("/register", { method: "POST", body: parsed.data });
    await setSession(json.token);
  } catch (e) {
    if (e instanceof ApiError && e.status === 422) return { errors: e.errors };
    return { errors: { email: ["حصلت مشكلة، جرّب تاني"] } };
  }
  redirect("/verify-email");
}

export async function loginAction(prev, formData) {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };

  try {
    const json = await fetchApi("/login", { method: "POST", body: parsed.data });
    await setSession(json.token);
  } catch (e) {
    // نفس الرسالة للإيميل الغلط والباسورد الغلط. و429 برسالة منفصلة.
    if (e instanceof ApiError && e.status === 429) return { errors: { email: ["محاولات كتير، استنى دقيقة"] } };
    return { errors: { email: ["بيانات الدخول غلط"] } };
  }
  redirect(safeNext(formData.get("next")));
}

export async function logoutAction() {
  const token = await getToken();
  if (token) await fetchApi("/logout", { method: "POST", token }).catch(() => {});
  await clearSession();
  redirect("/login");
}

export async function resendVerificationAction() {
  const token = await getToken();
  if (!token) redirect("/login");
  try {
    await fetchApi("/email/resend", { method: "POST", token });
    return { message: "بعتنا الرابط تاني" };
  } catch (e) {
    return { message: e instanceof ApiError && e.status === 429 ? "استنى شوية قبل ما تعيد الإرسال" : "حصلت مشكلة" };
  }
}
