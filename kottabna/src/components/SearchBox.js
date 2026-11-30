"use client";

import { useEffect, useState } from "react";

export default function SearchBox() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);

  useEffect(() => {
    if (!q) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, {
        signal: controller.signal,
      });
      setResults(await res.json());
    }, 500);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [q]);

  return (
    <div>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="دوّر على مقال..."
        className="rounded border p-2"
      />
      <ul>
        {q && results.map((r) => <li key={r.id}>{r.title}</li>)}
      </ul>
    </div>
  );
}
