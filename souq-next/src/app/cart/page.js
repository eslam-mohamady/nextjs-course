import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { getCart } from "@/lib/cart";
import { get } from "@/lib/api";
import { fmtPrice } from "@/lib/format";
import { removeFromCart } from "@/app/actions/cart";

export const metadata = { title: "السلة" };

async function CartContents() {
  const cart = await getCart();
  if (cart.length === 0) {
    return (
      <p>
        السلة فاضية. <Link href="/products" className="underline">روح للمنتجات</Link>
      </p>
    );
  }

  const ids = cart.map((i) => i.productId).join(",");
  const json = await get(`/products?ids=${ids}`, { cache: "no-store" });
  const products = new Map(json.data.map((p) => [p.id, p]));
  const lines = cart
    .map((i) => ({ ...i, product: products.get(i.productId) }))
    .filter((l) => l.product);
  const total = lines.reduce((s, l) => s + l.product.price_cents * l.qty, 0);

  return (
    <>
      <ul className="flex flex-col gap-4">
        {lines.map((l) => (
          <li key={l.productId} className="flex items-center gap-4 border-b pb-4">
            <div className="relative h-16 w-20">
              <Image src={l.product.image_url} alt={l.product.name} fill sizes="80px" className="rounded object-cover" />
            </div>
            <div className="flex-1">
              <p className="font-bold">{l.product.name}</p>
              <p>
                {fmtPrice(l.product.price_cents)} × {l.qty}
              </p>
            </div>
            <form action={removeFromCart.bind(null, l.productId)}>
              <button className="text-red-600">حذف</button>
            </form>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xl">الإجمالي: {fmtPrice(total)}</p>
      <a href="/checkout" className="mt-4 inline-block rounded bg-teal-700 px-4 py-2 text-white">
        إتمام الشراء
      </a>
    </>
  );
}

export default function CartPage() {
  return (
    <main className="mx-auto w-full max-w-3xl p-6">
      <h1 className="mb-4 text-2xl font-bold">السلة</h1>
      <Suspense fallback={<p>جاري تحميل السلة...</p>}>
        <CartContents />
      </Suspense>
    </main>
  );
}
