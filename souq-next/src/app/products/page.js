import { Suspense } from "react";
import Link from "next/link";
import { getProducts, getCategories } from "@/lib/api";
import ProductCard from "@/components/ProductCard";
import Pagination from "@/components/Pagination";
import SearchBox from "@/components/SearchBox";
import Filters from "@/components/Filters";

export const metadata = { title: "المنتجات" };

function readParams(sp) {
  return {
    q: sp.q || "",
    category: sp.category || "",
    min: sp.min || "",
    max: sp.max || "",
    sort: sp.sort || "",
  };
}

async function ProductGrid({ filters, page }) {
  const { data, meta } = await getProducts({ page, ...filters });

  if (data.length === 0) {
    return (
      <div className="rounded-lg border p-8 text-center" data-testid="empty">
        <p className="mb-2 font-bold">مفيش نتايج{filters.q ? ` لـ "${filters.q}"` : ""}</p>
        <p className="mb-4 text-sm text-gray-600">جرّب كلمة أقصر، أو شيل بعض الفلاتر.</p>
        <Link href="/products" className="underline">
          اعرض كل المنتجات
        </Link>
      </div>
    );
  }

  return (
    <>
      <p className="mb-2 text-sm text-gray-600">{meta.total} منتج</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
      <Pagination meta={meta} filters={filters} />
    </>
  );
}

function Skeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" data-testid="skeleton">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="h-64 animate-pulse rounded-lg bg-gray-200" />
      ))}
    </div>
  );
}

async function Results({ searchParams }) {
  const sp = await searchParams;
  const filters = readParams(sp);
  const page = Number(sp.page) || 1;
  const categories = await getCategories();
  return (
    <>
      <aside>
        <Filters categories={categories} values={filters} />
      </aside>
      <section>
        {/* key جديد مع كل بحث => الـ skeleton يظهر من جديد */}
        <Suspense key={JSON.stringify(sp)} fallback={<Skeleton />}>
          <ProductGrid filters={filters} page={page} />
        </Suspense>
      </section>
    </>
  );
}

export default function ProductsPage({ searchParams }) {
  return (
    <main className="mx-auto max-w-6xl p-6">
      <h1 className="mb-4 text-2xl font-bold">المنتجات</h1>
      <div className="mb-4">
        <Suspense fallback={null}>
          <SearchBox />
        </Suspense>
      </div>
      <div className="grid gap-6 md:grid-cols-[220px_1fr]">
        <Suspense fallback={<Skeleton />}>
          <Results searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
