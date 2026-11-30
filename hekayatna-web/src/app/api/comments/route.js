import { fetchApi } from "@/lib/api";
export async function GET(request) {
  const p = request.nextUrl.searchParams;
  const parent = p.get("parent");
  if (parent && !/^\d+$/.test(parent)) return Response.json({}, { status: 400 });
  const path = parent ? `/comments/${parent}/replies` : `/posts/${encodeURIComponent(p.get("slug") || "")}/comments`;
  const cursor = p.get("cursor");
  const json = await fetchApi(path + (cursor ? `?cursor=${encodeURIComponent(cursor)}` : ""));
  return Response.json({ data: json.data, next: json.meta?.next_cursor ?? null });
}
