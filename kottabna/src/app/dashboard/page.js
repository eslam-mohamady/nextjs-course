import { Suspense } from "react";
import { requireUser } from "@/lib/dal";
import { logout } from "@/app/(auth)/login/actions";

async function Welcome() {
  const user = await requireUser();
  return (
    <div>
      <p>أهلاً {user.name}</p>
      <form action={logout}>
        <button className="rounded border px-3 py-1">خروج</button>
      </form>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <main className="p-6">
      <h1>لوحة التحكم</h1>
      <Suspense fallback={<p>جاري التحميل...</p>}>
        <Welcome />
      </Suspense>
    </main>
  );
}
