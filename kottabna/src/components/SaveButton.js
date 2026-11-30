"use client";

import { useEffect, useState } from "react";

export default function SaveButton({ slug }) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const list = JSON.parse(localStorage.getItem("favorites") || "[]");
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSaved(list.includes(slug));
  }, [slug]);

  function toggle() {
    const list = JSON.parse(localStorage.getItem("favorites") || "[]");
    const next = saved ? list.filter((s) => s !== slug) : [...list, slug];
    localStorage.setItem("favorites", JSON.stringify(next));
    setSaved(!saved);
  }

  return (
    <button onClick={toggle} className="rounded border px-3 py-1">
      {saved ? "✓ محفوظ" : "حفظ في المفضلة"}
    </button>
  );
}
