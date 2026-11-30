"use client";

import { useActionState } from "react";
import Input from "@/components/ui/Input";
import SubmitButton from "@/components/auth/SubmitButton";

export default function AuthForm({ action, next = "/", withName = false, label }) {
  const [state, formAction] = useActionState(action, { errors: {} });
  const err = (f) => state.errors?.[f]?.[0];

  return (
    <form action={formAction} className="flex flex-col gap-3">
      <input type="hidden" name="next" value={next} />
      {withName && <Input name="name" placeholder="الاسم" aria-label="الاسم" error={err("name")} />}
      <Input name="email" type="email" placeholder="الإيميل" aria-label="الإيميل" error={err("email")} />
      <Input name="password" type="password" placeholder="الباسورد" aria-label="الباسورد" error={err("password")} />
      <SubmitButton>{label}</SubmitButton>
    </form>
  );
}
