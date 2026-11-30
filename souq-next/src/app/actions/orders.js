"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getCart, clearCart } from "@/lib/cart";
import { authFetch } from "@/lib/dal";

const schema = z.object({
  name: z.string().min(2, "الاسم مطلوب"),
  phone: z.string().regex(/^01[0-9]{9}$/, "رقم موبايل مصري صحيح"),
  city: z.string().min(2, "المدينة مطلوبة"),
  address: z.string().min(5, "العنوان قصير"),
  idempotency_key: z.string().uuid(),
});

export async function placeOrder(prev, formData) {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { errors: parsed.error.flatten().fieldErrors, message: "" };
  }

  const cart = await getCart();
  if (cart.length === 0) return { errors: {}, message: "السلة فاضية" };

  const res = await authFetch("/orders", {
    method: "POST",
    body: JSON.stringify({
      ...parsed.data,
      items: cart.map((i) => ({ product_id: i.productId, qty: i.qty })),
    }),
  });
  const json = await res.json();

  if (res.status === 401) redirect("/login?next=/checkout");
  if (res.status === 422 && json.product_name) {
    return { errors: {}, message: `المنتج "${json.product_name}" الكمية مش كافية، عدّل السلة` };
  }
  if (!res.ok) return { errors: {}, message: "حصلت مشكلة، جرّب تاني" };

  await clearCart();
  redirect(`/orders/${json.id}?placed=1`);
}
