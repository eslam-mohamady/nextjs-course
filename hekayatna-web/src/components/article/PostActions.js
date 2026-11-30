"use client";

import { useEffect, useState } from "react";


// شريط التفاعل. الحفظ هنا محلي في المتصفح (localStorage) والمشاركة حقيقية.
export default function PostActions({ slug, title }) {
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const key = `saved:${slug}`;

  useEffect(() => {
    // Hydration sync with browser-only state; static server markup remains stable.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSaved(localStorage.getItem(key) === "1");
  }, [key]);

  function toggleSave() {
    const next = !saved;
    setSaved(next);
    next ? localStorage.setItem(key, "1") : localStorage.removeItem(key);
  }

  async function share() {
    const url = window.location.href;
    if (navigator.share) return void navigator.share({ title, url }).catch(() => {});
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex items-center gap-4 border-y border-line py-2">
      <button type="button" onClick={toggleSave} aria-pressed={saved} className="font-heading text-sm text-muted aria-pressed:font-bold aria-pressed:text-brand-700">
        {saved ? "✓ محفوظ" : "احفظ"}
      </button>
      <button type="button" onClick={share} className="font-heading text-sm text-muted">
        {copied ? "اتنسخ الرابط" : "شارك"}
      </button>
    </div>
  );
}
