"use client";

import { useRef, useTransition } from "react";
import { deleteProduct } from "@/app/actions/admin";

export default function DeleteButton({ id, name }) {
  const dialog = useRef(null);
  const [pending, startTransition] = useTransition();

  return (
    <>
      <button onClick={() => dialog.current.showModal()} className="text-red-600">
        حذف
      </button>
      <dialog ref={dialog} className="m-auto rounded p-6">
        <p>تحذف "{name}"؟</p>
        <div className="mt-4 flex gap-2">
          <button
            disabled={pending}
            onClick={() =>
              startTransition(async () => {
                await deleteProduct(id);
                dialog.current.close();
              })
            }
            className="rounded bg-red-600 px-3 py-1 text-white"
          >
            تأكيد الحذف
          </button>
          <button onClick={() => dialog.current.close()}>إلغاء</button>
        </div>
      </dialog>
    </>
  );
}
