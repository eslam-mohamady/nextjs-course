import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="mb-2 text-2xl font-bold">الصفحة مش موجودة</h1>
      <Link href="/" className="text-brand-700 underline">
        ارجع للرئيسية
      </Link>
    </main>
  );
}
