import crypto from "node:crypto";
import { revalidateTag } from "next/cache";

export async function POST(request) {
  const secret = request.headers.get("x-secret") ?? "";
  const expected = process.env.REVALIDATE_SECRET ?? "";
  const a = Buffer.from(secret);
  const b = Buffer.from(expected);
  if (!expected || a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  const { tag } = await request.json();
  revalidateTag(tag, "max");
  return Response.json({ revalidated: tag });
}
