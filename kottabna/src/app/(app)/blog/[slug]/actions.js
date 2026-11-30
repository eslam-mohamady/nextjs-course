"use server";

import { z } from "zod";
import { updateTag } from "next/cache";

const schema = z.object({
  body: z.string().min(3, "التعليق قصير جدًا").max(1000, "التعليق طويل جدًا"),
});

export async function addComment(prevState, formData) {
  const slug = formData.get("slug");
  const parsed = schema.safeParse({ body: formData.get("body") });
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors, ok: false };
  }

  const res = await fetch(`${process.env.API_URL}/posts/${slug}/comments`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(parsed.data),
  });
  if (!res.ok) {
    return { errors: { body: ["حصلت مشكلة في الحفظ"] }, ok: false };
  }

  updateTag(`comments-${slug}`);
  return { errors: {}, ok: true };
}
