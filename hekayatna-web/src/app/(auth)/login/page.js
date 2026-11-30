import { Suspense } from "react";
import Link from "next/link";
import AuthForm from "@/components/auth/AuthForm";
import { loginAction } from "@/actions/auth";

export const metadata = { title: "تسجيل الدخول" };

async function LoginForm({ searchParams }) {
  const sp = await searchParams;
  return (
    <>
      {sp.verified && <p role="status" className="mb-3 rounded bg-brand-50 p-2 text-brand-700">تم تأكيد إيميلك، سجّل دخولك.</p>}
      <AuthForm action={loginAction} next={sp.next ?? "/"} label="دخول" />
    </>
  );
}

export default function Page({ searchParams }) {
  return (
    <main className="mx-auto max-w-sm px-4 py-10">
      <h1 className="mb-4 text-2xl font-bold">تسجيل الدخول</h1>
      <Suspense fallback={null}>
        <LoginForm searchParams={searchParams} />
      </Suspense>
      <p className="mt-4 text-base">
        معندكش حساب؟ <Link href="/register" className="text-brand-700 underline">سجّل</Link>
      </p>
    </main>
  );
}
