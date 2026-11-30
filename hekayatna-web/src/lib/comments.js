import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { fetchApi } from "@/lib/api";
export async function getComments(slug, id) {
  "use cache";
  cacheLife("seconds");
  cacheTag(`comments-${id}`);
  const json = await fetchApi(`/posts/${encodeURIComponent(slug)}/comments`);
  return { data: json.data, next: json.meta?.next_cursor ?? null };
}
