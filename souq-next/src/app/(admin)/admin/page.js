import { Suspense } from "react";
import { adminGet } from "@/lib/admin";
import { fmtPrice } from "@/lib/format";
import LazyRevenueChart from "@/components/LazyRevenueChart";

export const metadata = { title: "الإحصائيات" };

const Box = ({ h = "h-24", children }) => (
  <div className={`${h} rounded border p-4`}>{children}</div>
);

async function Summary() {
  const s = await adminGet("/stats/summary");
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Box>إيراد الشهر: {fmtPrice(s.revenue_cents)}</Box>
      <Box>طلبات الشهر: {s.orders_count}</Box>
      <Box>طلبات جديدة: <span data-testid="new-orders">{s.new_orders}</span></Box>
    </div>
  );
}

async function LowStock() {
  const items = await adminGet("/stats/low-stock");
  return (
    <Box h="h-auto">
      <strong>الأقل مخزونًا</strong>
      <ul>
        {items.map((p) => (
          <li key={p.id}>
            {p.name}: {p.stock}
          </li>
        ))}
      </ul>
    </Box>
  );
}

async function Revenue() {
  const rows = await adminGet("/stats/revenue");
  const data = rows.map((r) => ({ day: r.day, revenue: r.revenue_cents / 100 }));
  return <LazyRevenueChart data={data} />;
}

export default function Dashboard() {
  return (
    <main className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">الإحصائيات</h1>
      <Suspense fallback={<Box>...</Box>}>
        <Summary />
      </Suspense>
      <Suspense fallback={<Box h="h-40">...</Box>}>
        <LowStock />
      </Suspense>
      <Suspense fallback={<div className="h-64 animate-pulse bg-gray-200" />}>
        <Revenue />
      </Suspense>
    </main>
  );
}
