"use client";

import { useFormStatus } from "react-dom";

export default function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <button type="submit" disabled={pending} className="rounded border px-3 py-1">
      {pending ? "جاري الإرسال..." : "إرسال"}
    </button>
  );
}
