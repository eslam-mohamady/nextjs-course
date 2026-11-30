"use client";

import { useActionState } from "react";
import { placeOrder } from "@/app/actions/orders";

export default function CheckoutForm({ idempotencyKey }) {
  const [state, action, pending] = useActionState(placeOrder, { errors: {}, message: "" });
  const field = (name, label) => (
    <>
      <input name={name} placeholder={label} className="rounded border p-2" />
      {state.errors?.[name] && <p className="text-red-600">{state.errors[name][0]}</p>}
    </>
  );

  return (
    <form action={action} className="flex max-w-md flex-col gap-2">
      <input type="hidden" name="idempotency_key" value={idempotencyKey} />
      {field("name", "الاسم")}
      {field("phone", "الموبايل")}
      {field("city", "المدينة")}
      {field("address", "العنوان")}
      {state.message && <p className="text-red-600">{state.message}</p>}
      <button disabled={pending} className="rounded bg-teal-700 px-4 py-2 text-white">
        {pending ? "جاري تأكيد الطلب..." : "تأكيد الطلب"}
      </button>
    </form>
  );
}
