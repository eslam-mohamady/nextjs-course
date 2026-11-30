import { Suspense } from "react";
import Link from "next/link";
import AuthForm from "@/components/AuthForm";
import { login } from "@/app/actions/auth";
import { safeNext } from "@/lib/safe-next";

export const metadata = { title: "تسجيل الدخول" };

async function Form({ searchParams }) {
  const sp = await searchParams;
  const next = safeNext(sp.next);
  return (
    <>
      <AuthForm action={login} next={next} />
      <p className="mt-4">
        معندكش حساب؟ <Link href={`/register?next=${encodeURIComponent(next)}`} className="underline">سجّل</Link>
      </p>
    </>
  );
}

export default function LoginPage({ searchParams }) {
  return (
    <main className="mx-auto w-full max-w-5xl p-6">
      <h1 className="mb-4 text-2xl font-bold">تسجيل الدخول</h1>
      <Suspense fallback={null}>
        <Form searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
