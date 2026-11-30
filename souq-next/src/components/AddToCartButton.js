"use client";

import { useState, useTransition } from "react";
import { addToCart } from "@/app/actions/cart";

export default function AddToCartButton({ productId, disabled }) {
  const [isPending, startTransition] = useTransition();
  const [message, setMessage] = useState("");

  return (
    <div className="flex items-center gap-3">
      <button
        disabled={disabled || isPending}
        onClick={() =>
          startTransition(async () => {
            const res = await addToCart(productId);
            setMessage(res.message);
          })
        }
        className="rounded bg-teal-700 px-4 py-2 text-white disabled:opacity-50"
      >
        {isPending ? "جاري الإضافة..." : "أضف للسلة"}
      </button>
      {message && <span role="status">{message}</span>}
    </div>
  );
}
