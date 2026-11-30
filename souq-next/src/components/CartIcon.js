import { Suspense } from "react";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { getCart } from "@/lib/cart";

export async function CartCount() {
  const cart = await getCart();
  const count = cart.reduce((sum, i) => sum + i.qty, 0);
  return count > 0 ? <span data-testid="cart-count">{count}</span> : null;
}

export default function CartIcon() {
  return (
    <Link href="/cart" aria-label="السلة" className="flex items-center gap-1">
      <ShoppingCart size={20} />
      <Suspense fallback={null}>
        <CartCount />
      </Suspense>
    </Link>
  );
}
