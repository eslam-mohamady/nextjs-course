"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export default function SearchBox() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [value, setValue] = useState(params.get("q") ?? "");
  const [pending, startTransition] = useTransition();
  const timer = useRef(null);

  useEffect(() => () => clearTimeout(timer.current), []);

  function onChange(e) {
    const next = e.target.value;
    setValue(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const qs = new URLSearchParams(params.toString());
      if (next.trim()) qs.set("q", next.trim());
      else qs.delete("q");
      qs.delete("page");
      startTransition(() => router.replace(`${pathname}?${qs}`));
    }, 350);
  }

  return (
    <div className="relative">
      <input
        type="search"
        value={value}
        onChange={onChange}
        placeholder="ابحث عن منتج..."
        aria-label="بحث"
        className="w-full rounded border p-2"
      />
      {pending && (
        <span role="status" className="absolute start-2 top-2 text-sm text-gray-500">
          بنبحث...
        </span>
      )}
    </div>
  );
}
