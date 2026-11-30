import { timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { NextResponse } from "next/server";

function sameSecret(a = "", b = "") {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

// Laravel بينادي هنا بعد النشر (حتى المجدول). السر في header مش في الـ URL.
export async function POST(request) {
  if (!process.env.REVALIDATE_SECRET || !sameSecret(request.headers.get("x-revalidate-secret") ?? "", process.env.REVALIDATE_SECRET)) {
    return NextResponse.json({ message: "forbidden" }, { status: 403 });
  }
  const { tags } = await request.json().catch(() => ({ tags: [] }));
  const clean = (Array.isArray(tags) ? tags : []).filter((t) => typeof t === "string" && t.length < 100).slice(0, 20);
  for (const tag of clean) revalidateTag(tag, { expire: 0 });
  return NextResponse.json({ revalidated: clean });
}
