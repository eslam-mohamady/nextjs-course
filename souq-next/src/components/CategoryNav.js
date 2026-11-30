import Link from "next/link";
import { getCategories } from "@/lib/api";

export default async function CategoryNav({ active }) {
  const categories = await getCategories();

  return (
    <aside className="flex flex-col gap-2">
      <strong>التصنيفات</strong>
      <Link href="/products" className={!active ? "font-bold" : ""}>
        الكل
      </Link>
      {categories.map((c) => (
        <Link
          key={c.id}
          href={`/products?category=${c.slug}`}
          className={active === c.slug ? "font-bold" : ""}
        >
          {c.name}
        </Link>
      ))}
    </aside>
  );
}
