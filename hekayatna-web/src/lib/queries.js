import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { fetchApi } from "@/lib/api";

// كل دالة هنا public وبتتخزّن. مفيش cookies جوّاها.
export async function getLatestPosts() {
  "use cache";
  cacheLife("minutes");
  cacheTag("feed");
  const { data } = await fetchApi("/posts");
  return data;
}

export async function getPopularAuthors() {
  "use cache";
  cacheLife("minutes");
  cacheTag("feed", "authors");
  const { data } = await fetchApi("/authors/popular");
  return data;
}

export async function getTags() {
  "use cache";
  cacheLife("hours");
  cacheTag("tags");
  const { data } = await fetchApi("/tags");
  return data;
}

// بروفايل عام ومقالاته: بيانات عامة بس، متخزّنة. حالة المتابعة بتيجي من مكوّن dynamic.
export async function getProfile(username) {
  "use cache";
  cacheLife("minutes");
  cacheTag(`user-${username}`);
  try {
    const { data } = await fetchApi(`/users/${username}`);
    return data;
  } catch (e) {
    if (e.status === 404) return null;
    throw e;
  }
}

export async function getAuthorPosts(username) {
  "use cache";
  cacheLife("minutes");
  cacheTag(`user-${username}`, "feed");
  const { data } = await fetchApi(`/posts?author=${encodeURIComponent(username)}`);
  return data;
}

// المقال الكامل (public): متخزّن بـ tag خاص بيه، وبيتمسح لما Laravel أو الـ Action يبلّغوا.
export async function getPost(slug) {
  "use cache";
  cacheLife("minutes");
  cacheTag(`post-${slug}`);
  try {
    const { data } = await fetchApi(`/posts/${encodeURIComponent(slug)}`);
    return data;
  } catch (e) {
    if (e.status === 404) return null;
    throw e;
  }
}

export async function getTag(slug) {
  "use cache";
  cacheLife("minutes");
  cacheTag(`tag-${slug}`);
  try {
    const { data } = await fetchApi(`/tags/${encodeURIComponent(slug)}`);
    return data;
  } catch (e) {
    if (e.status === 404) return null;
    throw e;
  }
}

export async function getTagPosts(slug) {
  "use cache";
  cacheLife("minutes");
  cacheTag(`tag-${slug}`, "feed");
  const { data } = await fetchApi(`/posts?tag=${encodeURIComponent(slug)}`);
  return data;
}

// أول 50 مقال لـ generateStaticParams (مفيش عدّاد شهرة في الـ API، فبناخد الأحدث)
export async function getTopSlugs(limit = 50) {
  const slugs = [];
  let cursor = null;
  do {
    const json = await fetchApi(`/posts${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ""}`);
    slugs.push(...json.data.map((p) => p.slug));
    cursor = json.meta?.next_cursor ?? null;
  } while (cursor && slugs.length < limit);
  return slugs.slice(0, limit);
}
