import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";
import { register } from "@/app/actions/auth";
import { safeNext } from "@/lib/safe-next";

export const metadata = { title: "حساب جديد" };

async function Form({ searchParams }) {
  const sp = await searchParams;
  return <AuthForm action={register} next={safeNext(sp.next)} withName />;
}

export default function RegisterPage({ searchParams }) {
  return (
    <main className="mx-auto w-full max-w-5xl p-6">
      <h1 className="mb-4 text-2xl font-bold">حساب جديد</h1>
      <Suspense fallback={null}>
        <Form searchParams={searchParams} />
      </Suspense>
    </main>
  );
}
