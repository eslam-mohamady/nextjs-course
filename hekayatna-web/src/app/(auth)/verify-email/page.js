import { Suspense } from "react";
import { redirect } from "next/navigation";
import ResendButton from "@/components/auth/ResendButton";
import { requireUser } from "@/lib/dal";

export const metadata = { title: "تحقق من إيميلك" };

async function Verify() {
  const user = await requireUser();
  if (user.email_verified) redirect("/");
  return (
    <>
      <p className="mb-4">بعتنا رابط تأكيد على <strong dir="ltr">{user.email}</strong>. افتحه وبعدين ارجع.</p>
      <ResendButton />
    </>
  );
}

export default function Page() {
  return (
    <main className="mx-auto max-w-sm px-4 py-10 text-center">
      <h1 className="mb-4 text-2xl font-bold">تحقق من إيميلك</h1>
      <Suspense fallback={null}>
        <Verify />
      </Suspense>
    </main>
  );
}
