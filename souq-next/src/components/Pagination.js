import Link from "next/link";

export default function Pagination({ meta, filters = {} }) {
  const { current_page: current, last_page: last } = meta;

  function href(page) {
    const qs = new URLSearchParams({ page: String(page) });
    for (const [k, v] of Object.entries(filters)) if (v) qs.set(k, v);
    return `/products?${qs}`;
  }

  return (
    <nav aria-label="الترقيم" className="mt-8 flex items-center justify-center gap-2">
      {current > 1 ? (
        <Link href={href(current - 1)}>السابق</Link>
      ) : (
        <span className="opacity-40">السابق</span>
      )}
      {Array.from({ length: last }, (_, i) => i + 1).map((p) => (
        <Link
          key={p}
          href={href(p)}
          aria-current={p === current ? "page" : undefined}
          className={`rounded border px-3 py-1 ${p === current ? "bg-teal-700 text-white" : ""}`}
        >
          {p}
        </Link>
      ))}
      {current < last ? (
        <Link href={href(current + 1)}>التالي</Link>
      ) : (
        <span className="opacity-40">التالي</span>
      )}
    </nav>
  );
}
