import { Suspense } from "react";
import Link from "next/link";
import { requireUser, authFetch } from "@/lib/dal";
import { fmtPrice } from "@/lib/format";

export const metadata = { title: "طلباتي" };

async function Orders() {
  await requireUser("/orders");
  const orders = await (await authFetch("/orders")).json();

  if (orders.length === 0) return <p>مفيش طلبات لسه.</p>;
  return (
    <ul className="flex flex-col gap-3">
      {orders.map((o) => (
        <li key={o.id} className="rounded border p-4">
          <Link href={`/orders/${o.id}`} className="font-bold underline">
            طلب رقم {o.id}
          </Link>{" "}
          <span>{fmtPrice(o.total_cents)}</span> <span>({o.status})</span>
        </li>
      ))}
    </ul>
  );
}

export default function OrdersPage() {
  return (
    <main className="mx-auto w-full max-w-3xl p-6">
      <h1 className="mb-4 text-2xl font-bold">طلباتي</h1>
      <Suspense fallback={<p>لحظة...</p>}>
        <Orders />
      </Suspense>
    </main>
  );
}
