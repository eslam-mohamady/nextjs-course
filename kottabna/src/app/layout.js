import { Cairo } from "next/font/google";
import "./globals.css";
import { Suspense } from "react";
import UserMenu from "@/components/UserMenu";
import Providers from "@/components/Providers";
import ThemeToggle from "@/components/ThemeToggle";
import Script from "next/script";
import WebVitals from "@/components/WebVitals";
import NavLink from "@/components/NavLink";

const cairo = Cairo({ subsets: ["arabic", "latin"], display: "swap" });

export const metadata = {
  metadataBase: new URL("http://localhost:3000"),
  title: { default: "كتّابنا", template: "%s | كتّابنا" },
  description: "مدونة عربية بنبنيها مع بعض",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className="h-full antialiased"
    >
      <body className={`${cairo.className} min-h-full flex flex-col`}>
        <nav className="flex items-center justify-between border-b px-6 py-4">
          <span className="text-xl font-bold text-brand">كتّابنا</span>
          <div className="flex gap-4 ms-auto">
          <Suspense fallback={null}>
            <NavLink href="/">الرئيسية</NavLink>
            <NavLink href="/blog">المدونة</NavLink>
            <NavLink href="/about">عن المدونة</NavLink>
          </Suspense>
          </div>
          <ThemeToggle />
        </nav>
        <Suspense fallback={<p>أهلاً...</p>}>
          <UserMenu />
        </Suspense>
        <Providers>{children}</Providers>
        <WebVitals />
        <Script src="/analytics.js" strategy="lazyOnload" />
      </body>
    </html>
  );
}
