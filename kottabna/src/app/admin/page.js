import { Suspense } from "react";
import { requireAdmin } from "@/lib/dal";

async function Stats() {
  await requireAdmin();
  return <p>صفحة الأدمن</p>;
}

export default function AdminPage() {
  return (
    <main className="p-6">
      <h1>الأدمن</h1>
      <Suspense fallback={<p>جاري التحميل...</p>}>
        <Stats />
      </Suspense>
    </main>
  );
}
