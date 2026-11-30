import { Suspense } from "react";
import Link from "next/link";
import { adminGet } from "@/lib/admin";
import { fmtPrice } from "@/lib/format";

const STATUSES = ["pending", "paid", "shipped", "delivered", "canceled"];

async function List({ searchParams }) {
  const sp = await searchParams;
  const status = sp.status ?? "";
  const { data } = await adminGet(`/orders?status=${status}`);

  return (
    <ul className="flex flex-col gap-2">
      {data.map((o) => (
        <li key={o.id} className="rounded border p-3">
          <Link href={`/admin/orders/${o.id}`} className="underline">طلب {o.id}</Link> {o.name} {fmtPrice(o.total_cents)} ({o.status})
        </li>
      ))}
    </ul>
  );
}

export default function AdminOrders({ searchParams }) {
  return (
    <main>
      <h1 className="mb-4 text-2xl font-bold">الطلبات</h1>
      <div className="mb-4 flex gap-3">
        <Link href="/admin/orders">الكل</Link>
        {STATUSES.map((s) => (
          <Link key={s} href={`/admin/orders?status=${s}`}>{s}</Link>
        ))}
        <a href="/admin/orders/export">تصدير CSV</a>
      </div>
      <Suspense fallback={<p>لحظة...</p>}>
        <List searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
