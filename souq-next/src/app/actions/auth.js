"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createSession, deleteSession } from "@/lib/session";
import { safeNext } from "@/lib/safe-next";

const API = process.env.API_URL;

const loginSchema = z.object({
  email: z.string().email("الإيميل مش صحيح"),
  password: z.string().min(8, "الباسورد 8 حروف على الأقل"),
});

const registerSchema = loginSchema.extend({
  name: z.string().min(2, "الاسم قصير"),
});

async function callApi(path, body) {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(body),
  });
  return { res, json: await res.json() };
}

export async function login(prev, formData) {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };

  const { res, json } = await callApi("/login", parsed.data);
  if (!res.ok) return { errors: { email: [json.message ?? "بيانات الدخول غلط"] } };

  await createSession(json.token);
  redirect(safeNext(formData.get("next")));
}

export async function register(prev, formData) {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };

  const { res, json } = await callApi("/register", parsed.data);
  if (!res.ok) {
    return { errors: json.errors ?? { email: ["حصلت مشكلة في التسجيل"] } };
  }

  await createSession(json.token);
  redirect(safeNext(formData.get("next")));
}

export async function logout() {
  await deleteSession();
  redirect("/products");
}
