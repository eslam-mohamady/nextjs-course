import { Cairo } from "next/font/google";
import Link from "next/link";
import { Suspense } from "react";
import CartIcon from "@/components/CartIcon";
import UserMenu from "@/components/UserMenu";
import "./globals.css";

const cairo = Cairo({ subsets: ["arabic", "latin"], display: "swap" });

export const metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL),
  title: { default: "سوق نكست", template: "%s | سوق نكست" },
  description: "متجر إلكتروني بنبنيه بـ Next.js",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className="h-full antialiased"
    >
      <body className={`${cairo.className} min-h-full flex flex-col`}>
        <header className="flex items-center justify-between border-b px-6 py-4">
          <Link href="/products" className="text-xl font-bold text-teal-700">
            سوق نكست
          </Link>
          <div className="flex items-center gap-4">
            <CartIcon />
            <Suspense fallback={null}>
              <UserMenu />
            </Suspense>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
