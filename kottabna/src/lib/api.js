import "server-only";
import { cacheLife, cacheTag } from "next/cache";

const API = process.env.API_URL;

export async function getPosts() {
  "use cache";
  cacheLife("hours");
  cacheTag("posts");

  const res = await fetch(`${API}/posts`);
  if (!res.ok) throw new Error("فشل تحميل المقالات");
  return res.json();
}

export async function getPost(slug) {
  "use cache";
  cacheLife("hours");
  cacheTag(`post-${slug}`);

  const res = await fetch(`${API}/posts/${slug}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("فشل تحميل المقال");
  return res.json();
}

export async function getRelated(slug) {
  const posts = await getPosts();
  return posts.filter((p) => p.slug !== slug).slice(0, 3);
}

export async function getComments(slug) {
  "use cache";
  cacheLife("hours");
  cacheTag(`comments-${slug}`);

  const res = await fetch(`${API}/posts/${slug}/comments`);
  if (!res.ok) return [];
  return res.json();
}
