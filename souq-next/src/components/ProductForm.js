"use client";

import { useActionState } from "react";

export default function ProductForm({ action, categories, product }) {
  const [state, formAction, pending] = useActionState(action, { errors: {} });
  const err = (k) => state.errors?.[k] && <p className="text-red-600">{state.errors[k][0]}</p>;

  return (
    <form action={formAction} encType="multipart/form-data" className="flex max-w-lg flex-col gap-2">
      <input name="name" placeholder="الاسم" defaultValue={product?.name} className="rounded border p-2" />
      {err("name")}
      <select name="category_id" defaultValue={product?.category_id ?? ""} className="rounded border p-2">
        <option value="">التصنيف</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </select>
      {err("category_id")}
      <input name="price" placeholder="السعر بالجنيه" defaultValue={product ? product.price_cents / 100 : ""} className="rounded border p-2" />
      {err("price")}
      <input name="stock" placeholder="المخزون" defaultValue={product?.stock} className="rounded border p-2" />
      {err("stock")}
      <textarea name="description" placeholder="الوصف" defaultValue={product?.description} className="rounded border p-2" />
      {err("description")}
      <input name="image" type="file" accept="image/jpeg,image/png,image/webp" />
      {err("image")}
      <label>
        <input type="checkbox" name="is_active" defaultChecked={product?.is_active ?? true} /> مفعّل
      </label>
      <button disabled={pending} className="rounded bg-teal-700 px-4 py-2 text-white">
        {pending ? "جاري الحفظ..." : "حفظ"}
      </button>
    </form>
  );
}
