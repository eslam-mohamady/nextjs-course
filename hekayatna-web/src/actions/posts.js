"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { ApiError, fetchApi } from "@/lib/api";
import { requireVerified } from "@/lib/dal";
import { getToken } from "@/lib/session";

const MAX_JSON = 200_000;

const schema = z.object({
  id: z.number().int().positive().nullable(),
  title: z.string().trim().min(3, "العنوان أقصر من 3 حروف").max(150, "العنوان أطول من 150 حرف"),
  content: z.string().max(MAX_JSON, "المقال كبير جدًا"), // JSON كنص
  cover: z.string().url().max(500).nullable(),
  tags: z.array(z.string().max(30)).max(5, "5 tags بحد أقصى"),
  status: z.enum(["draft", "published", "scheduled"]),
  publishAt: z.string().nullable(),
});

// بتتنادى من الحفظ التلقائي (بصمت) ومن زراير "حفظ مسودة" و"نشر" و"جدولة"
export async function savePost(input) {
  await requireVerified();
  const parsed = schema.safeParse(input);
  if (!parsed.success) return { ok: false, errors: parsed.error.flatten().fieldErrors };
  const d = parsed.data;

  let doc;
  try {
    doc = JSON.parse(d.content);
  } catch {
    return { ok: false, errors: { content: ["المحتوى مش JSON صالح"] } };
  }

  const body = {
    title: d.title,
    content: doc,
    cover_path: d.cover,
    tags: d.tags,
    status: d.status,
    ...(d.status === "scheduled" ? { publish_at: d.publishAt } : {}),
  };

  try {
    const token = await getToken();
    // الملكية بيتحقق منها Laravel بالـ Policy: لو المقال مش بتاعك بيرجع 403
    const json = d.id
      ? await fetchApi(`/posts/${d.id}`, { method: "PUT", body, token })
      : await fetchApi("/posts", { method: "POST", body, token });
    const post = json.data;
    if (post.status === "published") {
      updateTag("feed");
      updateTag(`post-${post.slug}`);
      updateTag(`user-${post.author.username}`);
      post.tags.forEach((t) => updateTag(`tag-${t.slug}`));
      updateTag("tags");
    }
    return { ok: true, post: { id: post.id, slug: post.slug, status: post.status } };
  } catch (e) {
    if (e instanceof ApiError) {
      if (e.status === 422) return { ok: false, errors: e.errors };
      if (e.status === 403) return { ok: false, errors: { title: ["المقال ده مش بتاعك"] } };
    }
    return { ok: false, retry: true, errors: { title: ["مشكلة في الاتصال بالسيرفر"] } };
  }
}

// عدّاد المشاهدات: بعيد عن الكاش تمامًا، والفشل مبيهمش القارئ
export async function recordView(slug, sessionId) {
  try {
    await fetchApi(`/posts/${encodeURIComponent(slug)}/view`, { method: "POST", body: { session_id: sessionId } });
  } catch {}
}
