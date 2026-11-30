import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { fetchApi } from "@/lib/api";
import { getToken } from "@/lib/session";

// المستخدم الحالي: مرة واحدة في الطلب مهما اتنادت
export const getUser = cache(async () => {
  const token = await getToken();
  if (!token) return null;
  try {
    const json = await fetchApi("/me", { token });
    return { ...json.data, ...json.private };
  } catch {
    return null;
  }
});

export async function requireUser() {
  const user = await getUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireVerified() {
  const user = await requireUser();
  if (!user.email_verified) redirect("/verify-email");
  return user;
}

// للـ Client Components: حقول عامة بس. مفيش إيميل ولا توكن.
export function toPublicUser(user) {
  return { id: user.id, name: user.name, username: user.username, avatar: user.avatar };
}
