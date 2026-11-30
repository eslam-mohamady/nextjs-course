import { NextResponse } from "next/server";
import { fetchApi } from "@/lib/api";

// اقتراحات الـ tags للـ autocomplete
export async function GET(request) {
  const q = request.nextUrl.searchParams.get("q") ?? "";
  if (q.trim().length < 1) return NextResponse.json([]);
  try {
    const { data } = await fetchApi(`/tags?q=${encodeURIComponent(q.trim())}`);
    return NextResponse.json(data.map((t) => t.name));
  } catch {
    return NextResponse.json([]);
  }
}
