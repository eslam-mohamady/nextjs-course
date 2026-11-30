"use client";

import { useOptimistic, useTransition } from "react";
import { toggleProduct } from "@/app/actions/admin";

export default function ToggleActive({ id, active }) {
  const [optimistic, setOptimistic] = useOptimistic(active);
  const [, startTransition] = useTransition();

  return (
    <button
      role="switch"
      aria-checked={optimistic}
      onClick={() =>
        startTransition(async () => {
          setOptimistic(!optimistic);
          await toggleProduct(id);
        })
      }
      className={`rounded px-3 py-1 ${optimistic ? "bg-green-600 text-white" : "bg-gray-300"}`}
    >
      {optimistic ? "مفعّل" : "موقوف"}
    </button>
  );
}
