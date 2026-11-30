"use client";

import { useEffect, useRef, useState } from "react";

// شريط تقدم القراءة: scroll listener خفيف (passive) ومتجمّع في requestAnimationFrame
export default function ReadingProgress({ targetId }) {
  const [pct, setPct] = useState(0);
  const frame = useRef(0);

  useEffect(() => {
    const el = document.getElementById(targetId);
    if (!el) return;
    const update = () => {
      frame.current = 0;
      const rect = el.getBoundingClientRect();
      const total = rect.height - window.innerHeight;
      const done = Math.min(Math.max(-rect.top, 0), Math.max(total, 1));
      setPct(total <= 0 ? 100 : Math.round((done / total) * 100));
    };
    const onScroll = () => {
      if (!frame.current) frame.current = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame.current);
    };
  }, [targetId]);

  return (
    <div
      role="progressbar"
      aria-label="تقدم القراءة"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className="fixed inset-x-0 top-0 z-50 h-1 bg-transparent"
    >
      <div className="h-full bg-brand-600 transition-[width] duration-100" style={{ width: `${pct}%` }} />
    </div>
  );
}
