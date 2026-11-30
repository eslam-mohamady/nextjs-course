import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { adminGet } from "@/lib/admin";
import { fmtPrice } from "@/lib/format";
import ToggleActive from "@/components/ToggleActive";
import DeleteButton from "@/components/DeleteButton";

export const metadata = { title: "منتجات الأدمن" };

async function Table({ searchParams }) {
  const sp = await searchParams;
  const q = sp.q ?? "";
  const page = Number(sp.page) || 1;
  const { data, meta } = await adminGet(`/products?page=${page}&q=${encodeURIComponent(q)}`);

  return (
    <>
      <table className="w-full text-start">
        <thead>
          <tr>
            <th></th><th>الاسم</th><th>السعر</th><th>المخزون</th><th>الحالة</th><th></th>
          </tr>
        </thead>
        <tbody>
          {data.map((p) => (
            <tr key={p.id} className="border-t">
              <td>
                <Image src={p.image_url} alt={p.name} width={48} height={36} />
              </td>
              <td>{p.name}</td>
              <td>{fmtPrice(p.price_cents)}</td>
              <td>{p.stock}</td>
              <td>
                <ToggleActive id={p.id} active={p.is_active} />
              </td>
              <td className="flex gap-3">
                <Link href={`/admin/products/${p.id}/edit`}>تعديل</Link>
                <DeleteButton id={p.id} name={p.name} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-2">صفحة {meta.current_page} من {meta.last_page}</p>
    </>
  );
}

export default function AdminProducts({ searchParams }) {
  return (
    <main>
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">المنتجات</h1>
        <Link href="/admin/products/new" className="rounded bg-teal-700 px-3 py-1 text-white">
          منتج جديد
        </Link>
      </div>
      <Suspense fallback={<p>لحظة...</p>}>
        <Table searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
