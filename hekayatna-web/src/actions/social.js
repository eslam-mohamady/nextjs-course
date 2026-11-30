"use server";

import { updateTag } from "next/cache";
import { ApiError, fetchApi } from "@/lib/api";
import { getToken } from "@/lib/session";

export async function followAction(userId, username, follow) {
  const token = await getToken();
  if (!token) return { ok: false, error: "سجّل دخولك الأول" };
  try {
    const json = await fetchApi(`/users/${userId}/follow`, { method: follow ? "POST" : "DELETE", token });
    updateTag(`user-${username}`);
    return { ok: true, ...json };
  } catch (e) {
    return { ok: false, error: e instanceof ApiError && e.status === 429 ? "بطّئ شوية" : "معرفناش نكمل العملية" };
  }
}
