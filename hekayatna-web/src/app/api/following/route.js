import { NextResponse } from "next/server";
import { fetchApi } from "@/lib/api";
import { getToken } from "@/lib/session";

// Route Handler محمي: بيجيب الصفحة التالية من خلاصة "بتتابعهم" لزرار "حمّل المزيد"
export async function GET(request) {
  const token = await getToken();
  if (!token) return NextResponse.json({ message: "Unauthenticated" }, { status: 401 });

  const cursor = request.nextUrl.searchParams.get("cursor");
  const qs = cursor ? `?cursor=${encodeURIComponent(cursor)}` : "";
  const json = await fetchApi(`/feed/following${qs}`, { token });
  return NextResponse.json({ data: json.data, next: json.meta?.next_cursor ?? null });
}
