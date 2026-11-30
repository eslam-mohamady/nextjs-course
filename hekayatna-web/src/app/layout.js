import { Cairo, Noto_Naskh_Arabic } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import SearchBox from "@/components/SearchBox";
import UserMenu from "@/components/UserMenu";
import "./globals.css";

const cairo = Cairo({ subsets: ["arabic", "latin"], variable: "--font-cairo", display: "swap" });
const naskh = Noto_Naskh_Arabic({ subsets: ["arabic"], variable: "--font-naskh", display: "swap" });

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL),
  title: { default: "حكاياتنا", template: "%s | حكاياتنا" },
  description: "منصة نشر ومجتمع للكتّاب والقرّاء بالعربي",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl" className={`${cairo.variable} ${naskh.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-stone-50">
        <header className="border-b border-line bg-white">
          <div className="mx-auto flex max-w-5xl items-center gap-4 px-4 py-3">
            <Link href="/" className="font-heading text-2xl font-bold text-brand-700">
              حكاياتنا
            </Link>
            <SearchBox />
            <Link href="/dashboard/write" className="font-heading text-base font-bold text-brand-700">
              اكتب
            </Link>
            {/* القايمة dynamic (cookies) فلازم Suspense، والباقي static shell */}
            <Suspense fallback={<span className="h-8 w-16 animate-pulse rounded bg-stone-200" />}>
              <UserMenu />
            </Suspense>
          </div>
        </header>
        <div className="flex-1">{children}</div>
        <footer className="border-t border-line bg-white py-6 text-center text-base text-muted">
          حكاياتنا، منصة للكتّاب العرب
        </footer>
      </body>
    </html>
  );
}
