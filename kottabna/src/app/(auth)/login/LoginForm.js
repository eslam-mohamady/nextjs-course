"use client";

import { useActionState } from "react";
import { login } from "./actions";

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, { errors: {} });

  return (
    <form action={action} className="flex max-w-sm flex-col gap-2 p-6">
      <input name="email" type="email" placeholder="الإيميل" className="rounded border p-2" />
      {state.errors?.email && <p className="text-red-600">{state.errors.email[0]}</p>}
      <input name="password" type="password" placeholder="الباسورد" className="rounded border p-2" />
      {state.errors?.password && <p className="text-red-600">{state.errors.password[0]}</p>}
      <button disabled={pending} className="rounded border px-3 py-1">
        {pending ? "جاري الدخول..." : "دخول"}
      </button>
    </form>
  );
}
