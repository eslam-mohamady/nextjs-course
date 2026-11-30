"use client";

import Button from "@/components/ui/Button";

export default function Error({ reset }) {
  return (
    <main className="mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="mb-2 text-2xl font-bold">حصلت مشكلة</h1>
      <p className="mb-4 text-muted">جرّب تاني بعد شوية.</p>
      <Button onClick={reset}>حاول تاني</Button>
    </main>
  );
}
