import Link from "next/link";

export default function DashboardLayout({ children }) {
  return (
    <div className="mx-auto grid max-w-5xl gap-6 px-4 py-6 md:grid-cols-[180px_1fr]">
      <nav className="flex flex-col gap-2 font-heading text-base">
        <Link href="/dashboard">الإحصائيات</Link>
        <Link href="/dashboard/posts">مقالاتي</Link>
        <Link href="/dashboard/following">بتتابعهم</Link>
        <Link href="/dashboard/notifications">الإشعارات</Link>
        <Link href="/dashboard/settings">الإعدادات</Link>
        <Link href="/dashboard/write">مقال جديد</Link>
      </nav>
      <main>{children}</main>
    </div>
  );
}
