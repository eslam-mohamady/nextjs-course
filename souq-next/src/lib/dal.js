import "server-only";
import { redirect } from "next/navigation";
import { getToken } from "@/lib/session";

const API = process.env.API_URL;

export async function authFetch(path, options = {}) {
  const token = await getToken();
  return fetch(`${API}${path}`, {
    ...options,
    cache: "no-store",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
}

export async function getUser() {
  if (!(await getToken())) return null;
  const res = await authFetch("/me");
  return res.ok ? res.json() : null;
}

export async function requireUser(next = "/orders") {
  const user = await getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

export async function requireAdmin() {
  const user = await requireUser("/admin");
  if (user.role !== "admin") redirect("/");
  return user;
}
