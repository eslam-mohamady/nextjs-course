import { NextResponse } from "next/server";
import { fetchApi, ApiError } from "@/lib/api";
import { getToken } from "@/lib/session";

const MAX = 2 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

// Route Handler محمي: بيتأكد من الجلسة، يفحص الحجم والنوع، وبعدين يبعت لـ Laravel
export async function POST(request) {
  const token = await getToken();
  if (!token) return NextResponse.json({ message: "لازم تسجّل دخول" }, { status: 401 });

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!file || typeof file === "string") return NextResponse.json({ message: "مفيش ملف" }, { status: 400 });
  if (file.size > MAX) return NextResponse.json({ message: "الصورة أكبر من 2 ميجا" }, { status: 413 });
  if (!TYPES.includes(file.type)) return NextResponse.json({ message: "النوع لازم JPG أو PNG أو WebP" }, { status: 415 });

  const body = new FormData();
  body.set("file", file);
  try {
    const { url } = await fetchApi("/uploads", { method: "POST", body, token });
    return NextResponse.json({ url });
  } catch (e) {
    const status = e instanceof ApiError ? e.status : 502;
    return NextResponse.json({ message: "فشل الرفع" }, { status });
  }
}
