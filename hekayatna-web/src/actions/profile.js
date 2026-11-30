"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ApiError, fetchApi } from "@/lib/api";
import { requireUser } from "@/lib/dal";
import { getToken } from "@/lib/session";

const schema = z.object({
  name: z.string().trim().min(2, "الاسم قصير").max(60, "الاسم طويل"),
  username: z.string().regex(/^[A-Za-z0-9_-]{3,30}$/, "حروف إنجليزي وأرقام و _ بس، من 3 لـ 30"),
  bio: z.string().max(300, "النبذة أطول من 300 حرف").optional(),
});

export async function updateProfileAction(prev, formData) {
  const user = await requireUser();
  const parsed = schema.safeParse({
    name: formData.get("name"),
    username: formData.get("username"),
    bio: formData.get("bio") ?? "",
  });
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };

  const body = new FormData();
  body.set("_method", "PUT"); // Laravel مبيقراش multipart مع PUT، فبنبعت POST ومعاه _method
  for (const [k, v] of Object.entries(parsed.data)) body.set(k, v ?? "");
  const avatar = formData.get("avatar");
  if (avatar && avatar.size > 0) body.set("avatar", avatar);

  try {
    // الـ id من الجلسة، مش من الفورم: مفيش طريقة نعدّل بروفايل حد تاني من هنا
    await fetchApi(`/users/${user.id}`, { method: "POST", body, token: await getToken() });
  } catch (e) {
    if (e instanceof ApiError && e.status === 422) return { errors: e.errors };
    return { errors: { name: ["حصلت مشكلة في الحفظ"] } };
  }
  updateTag(`user-${user.username}`);
  updateTag(`user-${parsed.data.username}`);
  redirect(`/u/${parsed.data.username}`);
}
