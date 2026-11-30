import { Suspense } from "react";
import { requireUser } from "@/lib/dal";
import CheckoutForm from "@/components/CheckoutForm";

export const metadata = { title: "إتمام الشراء" };

async function Checkout() {
  await requireUser("/checkout");
  return <CheckoutForm idempotencyKey={crypto.randomUUID()} />;
}

export default function CheckoutPage() {
  return (
    <main className="mx-auto w-full max-w-3xl p-6">
      <h1 className="mb-4 text-2xl font-bold">إتمام الشراء</h1>
      <Suspense fallback={<p>لحظة...</p>}>
        <Checkout />
      </Suspense>
    </main>
  );
}
