import { Suspense } from "react";
import Link from "next/link";
import { requireAdmin } from "@/lib/dal";

async function Guard({ children }) {
  await requireAdmin();
  return children;
}

export default function AdminLayout({ children }) {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6 p-6 md:grid-cols-[180px_1fr]">
      <aside className="flex flex-col gap-2">
        <strong>الأدمن</strong>
        <Link href="/admin">الإحصائيات</Link>
        <Link href="/admin/products">المنتجات</Link>
        <Link href="/admin/orders">الطلبات</Link>
      </aside>
      <Suspense fallback={<p>لحظة...</p>}>
        <Guard>{children}</Guard>
      </Suspense>
    </div>
  );
}
