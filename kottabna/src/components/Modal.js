"use client";

import { useState } from "react";

export default function Modal({ title, children }) {
  const [open, setOpen] = useState(false);

  return (
    <div>
      <button onClick={() => setOpen(!open)} className="rounded border px-3 py-1">
        {title}
      </button>
      {open && <div className="mt-2 rounded border p-4">{children}</div>}
    </div>
  );
}
