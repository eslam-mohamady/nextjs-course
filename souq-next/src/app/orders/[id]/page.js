import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireUser, authFetch } from "@/lib/dal";
import { fmtPrice } from "@/lib/format";

async function Order({ params, searchParams }) {
  const { id } = await params;
  const sp = await searchParams;
  await requireUser(`/orders/${id}`);

  const res = await authFetch(`/orders/${Number(id)}`);
  if (res.status === 404) notFound();
  const order = await res.json();

  return (
    <>
      {sp.placed && <p className="mb-4 rounded bg-green-100 p-3">تم تأكيد طلبك. شكرًا!</p>}
      <h1 className="mb-2 text-2xl font-bold">طلب رقم {order.id}</h1>
      <p>الحالة: {order.status}</p>
      <ul className="my-4">
        {order.items.map((i) => (
          <li key={i.id}>
            {i.name} × {i.qty}: {fmtPrice(i.price_cents * i.qty)}
          </li>
        ))}
      </ul>
      <p className="text-xl">الإجمالي: {fmtPrice(order.total_cents)}</p>
    </>
  );
}

export default function OrderPage({ params, searchParams }) {
  return (
    <main className="mx-auto w-full max-w-3xl p-6">
      <Suspense fallback={<p>لحظة...</p>}>
        <Order params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
