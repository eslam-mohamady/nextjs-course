import { Suspense } from "react";
import { notFound } from "next/navigation";
import { adminGet } from "@/lib/admin";
import { fmtPrice } from "@/lib/format";
import StatusButtons from "@/components/StatusButtons";

async function Detail({ params }) {
  const { id } = await params;
  const o = await adminGet(`/orders/${Number(id)}`);
  if (!o) notFound();

  return (
    <>
      <h1 className="text-2xl font-bold">طلب {o.id}</h1>
      <p>{o.name} - {o.phone} - {o.city} - {o.address}</p>
      <ul className="my-3">
        {o.items.map((i) => (
          <li key={i.id}>{i.name} × {i.qty}: {fmtPrice(i.price_cents * i.qty)}</li>
        ))}
      </ul>
      <p>الحالة: {o.status}</p>
      <StatusButtons id={o.id} status={o.status} />
    </>
  );
}

export default function AdminOrder({ params }) {
  return (
    <main>
      <Suspense fallback={<p>لحظة...</p>}>
        <Detail params={params} />
      </Suspense>
    </main>
  );
}
