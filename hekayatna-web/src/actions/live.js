"use server";
import { updateTag } from "next/cache";
import { fetchApi } from "@/lib/api";
import { getToken } from "@/lib/session";

export async function addComment(postId, previous, form) {
  const token = await getToken();
  if (!token) return { error: "سجّل دخولك الأول" };
  try {
    const json = await fetchApi(`/posts/${postId}/comments`, { token, method: "POST", body: {
      body: form.get("body"), parent_id: form.get("parent_id") ? Number(form.get("parent_id")) : null,
    } });
    updateTag(`comments-${postId}`);
    return { comment: json.data };
  } catch (e) { return { error: e.status === 422 ? "اكتب تعليق من حرف لألف حرف، والرد على تعليق رئيسي بس" : "معرفناش نبعت التعليق" }; }
}
export async function deleteComment(postId, commentId) {
  const token = await getToken();
  if (!token) return { error: "سجّل دخولك الأول" };
  try { await fetchApi(`/comments/${commentId}`, { token, method: "DELETE" }); updateTag(`comments-${postId}`); return { ok: true }; }
  catch { return { error: "معرفناش نمسح التعليق" }; }
}
export async function toggleLike(postId, liked) {
  const token = await getToken();
  if (!token) return { error: "سجّل دخولك الأول" };
  try { return await fetchApi(`/posts/${postId}/like`, { token, method: liked ? "POST" : "DELETE" }); }
  catch { return { error: "معرفناش نغيّر اللايك" }; }
}
export async function markRead(id) {
  const token = await getToken();
  if (!token) return { error: "سجّل دخولك الأول" };
  try { return await fetchApi(`/notifications/read${id ? `/${encodeURIComponent(id)}` : ""}`, { token, method: "POST" }); }
  catch { return { error: "معرفناش نغيّر الإشعار" }; }
}
