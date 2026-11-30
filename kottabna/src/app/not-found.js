import Link from "next/link";

export default function NotFound() {
  return (
    <main className="p-6">
      <h1>الصفحة دي مش موجودة</h1>
      <Link href="/">الرجوع للرئيسية</Link>
    </main>
  );
}
