"use server";

import { z } from "zod";
import { redirect } from "next/navigation";
import { setSession, getToken, clearSession } from "@/lib/session";

const schema = z.object({
  email: z.string().email("الإيميل مش صحيح"),
  password: z.string().min(1, "الباسورد مطلوب"),
});

export async function login(prevState, formData) {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors };
  }

  const res = await fetch(`${process.env.API_URL}/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(parsed.data),
  });
  const data = await res.json();
  if (!res.ok) {
    return { errors: data.errors ?? { email: [data.message] } };
  }

  await setSession(data.token);
  redirect("/dashboard");
}

export async function logout() {
  const token = await getToken();
  if (token) {
    await fetch(`${process.env.API_URL}/logout`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    });
  }
  await clearSession();
  redirect("/");
}
