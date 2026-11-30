import Link from "next/link";

export const metadata = { title: "للمشتركين فقط" };

export default function Forbidden() {
  return (
    <main className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="mb-2 text-2xl font-bold">المحتوى ده للمشتركين</h1>
      <p className="mb-4 text-muted">اشترك عشان تقرا المقالات المدفوعة.</p>
      <Link href="/" className="text-brand-700 underline">
        الرئيسية
      </Link>
    </main>
  );
}
