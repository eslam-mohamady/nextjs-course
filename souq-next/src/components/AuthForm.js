"use client";

import { useActionState } from "react";

export default function AuthForm({ action, next, withName }) {
  const [state, formAction, pending] = useActionState(action, { errors: {} });

  return (
    <form action={formAction} className="flex max-w-sm flex-col gap-2">
      <input type="hidden" name="next" value={next} />
      {withName && (
        <>
          <input name="name" placeholder="الاسم" className="rounded border p-2" />
          {state.errors?.name && <p className="text-red-600">{state.errors.name[0]}</p>}
        </>
      )}
      <input name="email" type="email" placeholder="الإيميل" className="rounded border p-2" />
      {state.errors?.email && <p className="text-red-600">{state.errors.email[0]}</p>}
      <input name="password" type="password" placeholder="الباسورد" className="rounded border p-2" />
      {state.errors?.password && <p className="text-red-600">{state.errors.password[0]}</p>}
      <button disabled={pending} className="rounded bg-teal-700 px-4 py-2 text-white">
        {pending ? "لحظة..." : "تأكيد"}
      </button>
    </form>
  );
}
