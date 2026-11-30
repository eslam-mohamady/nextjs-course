"use server";

import { revalidatePath } from "next/cache";
import { getCart, saveCart } from "@/lib/cart";
import { get } from "@/lib/api";

export async function addToCart(productId) {
  const id = Math.trunc(Number(productId));
  const json = await get(`/products?ids=${id}`, { cache: "no-store" });
  const product = json?.data[0];
  if (!product) return { ok: false, message: "المنتج مش موجود" };
  if (product.stock === 0) return { ok: false, message: "نفذت الكمية" };

  const cart = await getCart();
  const line = cart.find((i) => i.productId === id);
  if (line) line.qty = Math.min(line.qty + 1, product.stock);
  else cart.push({ productId: id, qty: 1 });

  await saveCart(cart);
  revalidatePath("/cart");
  return { ok: true, message: "اتضاف للسلة" };
}

export async function updateQty(productId, qty) {
  const id = Math.trunc(Number(productId));
  const n = Math.min(Math.max(Math.trunc(Number(qty)) || 1, 1), 20);
  const cart = await getCart();
  const line = cart.find((i) => i.productId === id);
  if (line) line.qty = n;
  await saveCart(cart);
  revalidatePath("/cart");
}

export async function removeFromCart(productId) {
  const id = Math.trunc(Number(productId));
  const cart = await getCart();
  await saveCart(cart.filter((i) => i.productId !== id));
  revalidatePath("/cart");
}
