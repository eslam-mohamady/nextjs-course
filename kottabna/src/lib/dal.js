import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { getToken } from "@/lib/session";

export const getUser = cache(async () => {
  const token = await getToken();
  if (!token) return null;

  const res = await fetch(`${process.env.API_URL}/me`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) return null;
  return res.json();
});

export async function requireUser() {
  const user = await getUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") redirect("/dashboard");
  return user;
}
