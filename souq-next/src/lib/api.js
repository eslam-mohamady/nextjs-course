import "server-only";
import { cacheLife, cacheTag } from "next/cache";

const API = process.env.API_URL;

export async function get(path, options) {
  const res = await fetch(`${API}${path}`, {
    headers: { Accept: "application/json" },
    ...options,
  });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`API error ${res.status}`);
  return res.json();
}

export async function getProducts({ page = 1, category = "", q = "", sort = "", min = "", max = "" } = {}) {
  "use cache";
  cacheLife("minutes");
  cacheTag("products");

  const qs = new URLSearchParams({ page: String(page) });
  if (category) qs.set("category", category);
  if (q) qs.set("q", q);
  if (sort) qs.set("sort", sort);
  // الفورم بالجنيه والـ API بالقروش
  if (min !== "" && Number(min) >= 0) qs.set("min_price", String(Math.round(Number(min) * 100)));
  if (max !== "" && Number(max) >= 0) qs.set("max_price", String(Math.round(Number(max) * 100)));
  return get(`/products?${qs}`);
}

export async function getProduct(slug) {
  "use cache";
  cacheLife("minutes");
  cacheTag("products", `product-${slug}`);

  const json = await get(`/products/${slug}`);
  return json ? json.data : null;
}

export async function getCategories() {
  "use cache";
  cacheLife("hours");
  cacheTag("categories");

  return get("/categories");
}
