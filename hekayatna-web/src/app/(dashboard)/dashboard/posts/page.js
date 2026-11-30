import { Suspense } from "react";
import Link from "next/link";
import Skeleton from "@/components/ui/Skeleton";
import { fetchApi } from "@/lib/api";
import { requireVerified } from "@/lib/dal";
import { getToken } from "@/lib/session";

export const metadata = { title: "مقالاتي" };
const STATUS = { draft: "مسودة", scheduled: "مجدول", published: "منشور" };

async function List() {
  await requireVerified();
  const { data } = await fetchApi("/me/posts", { token: await getToken() });
  if (!data.length) return <p className="text-muted">لسه مكتبتش حاجة. <Link href="/dashboard/write" className="text-brand-700">ابدأ مقال</Link></p>;
  return (
    <ul className="divide-y divide-line rounded-lg border border-line bg-white">
      {data.map((p) => (
        <li key={p.id} className="flex items-center gap-3 p-3">
          <span className="rounded-full bg-stone-100 px-2 font-heading text-xs">{STATUS[p.status]}</span>
          <span className="flex-1 font-bold">{p.title}</span>
          <span className="text-sm text-muted">{p.views} مشاهدة</span>
          {p.status === "published" && <Link href={`/posts/${p.slug}`} className="font-heading text-sm">اعرض</Link>}
          <Link href={`/dashboard/write?id=${p.id}`} className="font-heading text-sm text-brand-700">تعديل</Link>
        </li>
      ))}
    </ul>
  );
}

export default function PostsPage() {
  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">مقالاتي</h1>
      <Suspense fallback={<Skeleton className="h-40 w-full" />}><List /></Suspense>
    </div>
  );
}
