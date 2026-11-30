"use server";

import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { z } from "zod";
import { requireAdmin, authFetch } from "@/lib/dal";
import { getToken } from "@/lib/session";

const API = process.env.API_URL;
const TYPES = ["image/jpeg", "image/png", "image/webp"];

const schema = z.object({
  category_id: z.coerce.number().int().positive("اختار تصنيف"),
  name: z.string().min(3, "الاسم 3 حروف على الأقل").max(120, "الاسم طويل"),
  price: z.coerce.number().positive("السعر لازم يكون موجب"),
  stock: z.coerce.number().int("المخزون رقم صحيح").min(0, "المخزون مش سالب"),
  description: z.string().min(5, "الوصف قصير"),
});

async function save(path, formData) {
  await requireAdmin();
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };

  const image = formData.get("image");
  if (image && image.size > 0) {
    if (!TYPES.includes(image.type)) return { errors: { image: ["الصورة لازم jpeg أو png أو webp"] } };
    if (image.size > 2 * 1024 * 1024) return { errors: { image: ["الصورة أكبر من 2 ميجا"] } };
  }

  const body = new FormData();
  const d = parsed.data;
  body.set("category_id", d.category_id);
  body.set("name", d.name);
  body.set("description", d.description);
  body.set("price_cents", Math.round(d.price * 100));
  body.set("stock", d.stock);
  body.set("is_active", formData.get("is_active") ? "1" : "0");
  if (image && image.size > 0) body.set("image", image);

  const res = await fetch(`${API}/admin${path}`, {
    method: "POST",
    headers: { Accept: "application/json", Authorization: `Bearer ${await getToken()}` },
    body,
  });
  if (!res.ok) {
    const json = await res.json();
    return { errors: json.errors ?? { name: ["حصلت مشكلة في الحفظ"] } };
  }
  const { data } = await res.json();

  updateTag("products");
  updateTag(`product-${data.slug}`);
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function createProduct(prev, formData) {
  return save("/products", formData);
}

export async function updateProduct(id, prev, formData) {
  return save(`/products/${Number(id)}`, formData);
}

export async function toggleProduct(id) {
  await requireAdmin();
  const res = await authFetch(`/admin/products/${Number(id)}/toggle`, { method: "PATCH" });
  const { data } = await res.json();
  updateTag("products");
  updateTag(`product-${data.slug}`);
  revalidatePath("/admin/products");
}

export async function deleteProduct(id) {
  await requireAdmin();
  await authFetch(`/admin/products/${Number(id)}`, { method: "DELETE" });
  updateTag("products");
  revalidatePath("/admin/products");
}

export async function updateOrderStatus(id, status) {
  await requireAdmin();
  const res = await authFetch(`/admin/orders/${Number(id)}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
  const json = await res.json();
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${Number(id)}`);
  return res.ok ? { ok: true } : { ok: false, message: json.message };
}
