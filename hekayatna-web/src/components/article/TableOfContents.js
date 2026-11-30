"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

// فهرس العناوين: IntersectionObserver بيعرف العنوان اللي القارئ واقف عنده
export default function TableOfContents({ items }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const els = items.map((i) => document.getElementById(i.id)).filter(Boolean);
    if (!els.length) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "0px 0px -70% 0px" },
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [items]);

  if (!items.length) return null;
  return (
    <nav aria-label="فهرس المقال" className="text-base">
      <p className="mb-2 font-heading font-bold">في المقال</p>
      <ul className="flex flex-col gap-1 border-s border-line ps-3">
        {items.map((i) => (
          <li key={i.id} className={i.level === 3 ? "ps-3" : ""}>
            <a href={`#${i.id}`} aria-current={active === i.id ? "location" : undefined} className={cn("block py-0.5", active === i.id ? "font-bold text-brand-700" : "text-muted")}>
              {i.text}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
