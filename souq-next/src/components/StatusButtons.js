"use client";

import { useState, useTransition } from "react";
import { updateOrderStatus } from "@/app/actions/admin";

const NEXT = { pending: ["paid", "canceled"], paid: ["shipped", "canceled"], shipped: ["delivered"], delivered: [], canceled: [] };

export default function StatusButtons({ id, status }) {
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-2">
      {NEXT[status].map((s) => (
        <button
          key={s}
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              const res = await updateOrderStatus(id, s);
              setMessage(res.ok ? "" : res.message);
            })
          }
          className="rounded border px-3 py-1"
        >
          {s}
        </button>
      ))}
      {message && <span className="text-red-600">{message}</span>}
    </div>
  );
}
