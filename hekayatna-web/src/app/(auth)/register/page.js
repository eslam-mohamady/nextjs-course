import Link from "next/link";
import AuthForm from "@/components/auth/AuthForm";
import { registerAction } from "@/actions/auth";

export const metadata = { title: "حساب جديد" };

export default function Page() {
  return (
    <main className="mx-auto max-w-sm px-4 py-10">
      <h1 className="mb-4 text-2xl font-bold">حساب جديد</h1>
      <AuthForm action={registerAction} withName label="سجّل" />
      <p className="mt-4 text-base">
        عندك حساب؟ <Link href="/login" className="text-brand-700 underline">ادخل</Link>
      </p>
    </main>
  );
}
