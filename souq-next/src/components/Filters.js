import Form from "next/form";
import Link from "next/link";

export default function Filters({ categories, values }) {
  const { q, category, min, max, sort } = values;
  return (
    <Form action="/products" className="flex flex-col gap-3">
      {/* الـ q بيتحافظ عليه كـ hidden لأن SearchBox برا الفورم */}
      {q && <input type="hidden" name="q" value={q} />}
      <label className="flex flex-col gap-1">
        التصنيف
        <select name="category" defaultValue={category} className="rounded border p-2">
          <option value="">الكل</option>
          {categories.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </label>
      <div className="flex gap-2">
        <input name="min" type="number" min="0" defaultValue={min} placeholder="من" aria-label="السعر من" className="w-full rounded border p-2" />
        <input name="max" type="number" min="0" defaultValue={max} placeholder="إلى" aria-label="السعر إلى" className="w-full rounded border p-2" />
      </div>
      <label className="flex flex-col gap-1">
        الترتيب
        <select name="sort" defaultValue={sort} className="rounded border p-2">
          <option value="">الأحدث</option>
          <option value="price_asc">الأرخص</option>
          <option value="price_desc">الأغلى</option>
        </select>
      </label>
      <button className="rounded bg-teal-700 p-2 text-white">تطبيق</button>
      <Link href="/products" className="text-center text-sm underline">
        مسح الفلاتر
      </Link>
    </Form>
  );
}
