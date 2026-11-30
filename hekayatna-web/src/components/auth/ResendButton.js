"use client";

import { useActionState } from "react";
import { resendVerificationAction } from "@/actions/auth";
import SubmitButton from "@/components/auth/SubmitButton";

export default function ResendButton() {
  const [state, action] = useActionState(resendVerificationAction, null);
  return (
    <form action={action} className="flex flex-col items-center gap-2">
      <SubmitButton>أعد إرسال الرابط</SubmitButton>
      {state?.message && <p role="status" className="text-base text-muted">{state.message}</p>}
    </form>
  );
}
