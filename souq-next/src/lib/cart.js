import "server-only";
import { cookies } from "next/headers";

const MAX_ITEMS = 12;
const MAX_QTY = 20;

export async function getCart() {
  const store = await cookies();
  try {
    const raw = JSON.parse(store.get("cart")?.value ?? "[]");
    return Array.isArray(raw) ? raw.slice(0, MAX_ITEMS) : [];
  } catch {
    return [];
  }
}

export async function saveCart(items) {
  const store = await cookies();
  const clean = items
    .filter((i) => i.qty > 0)
    .slice(0, MAX_ITEMS)
    .map((i) => ({
      productId: Number(i.productId),
      qty: Math.min(Math.max(Math.trunc(i.qty), 1), MAX_QTY),
    }));
  store.set("cart", JSON.stringify(clean), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearCart() {
  const store = await cookies();
  store.delete("cart");
}
