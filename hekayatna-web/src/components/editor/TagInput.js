"use client";

import { useEffect, useState } from "react";

export const MAX_TAGS = 5;
// نفس تنظيف Laravel: trim وlowercase وإزالة الرموز
export const cleanTag = (t) => t.replace(/[^\p{L}\p{N}\s-]/gu, "").trim().toLowerCase().slice(0, 30);

export default function TagInput({ tags, onChange }) {
  const [text, setText] = useState("");
  const [suggestions, setSuggestions] = useState([]);

  useEffect(() => {
    const q = cleanTag(text);
    if (!q) return;
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/tags?q=${encodeURIComponent(q)}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then(setSuggestions)
        .catch(() => {});
    }, 200);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [text]);

  function add(raw) {
    const t = cleanTag(raw);
    if (t.length >= 2 && !tags.includes(t) && tags.length < MAX_TAGS) onChange([...tags, t]);
    setText("");
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-white p-2">
        {tags.map((t) => (
          <span key={t} className="flex items-center gap-1 rounded-full bg-brand-50 px-3 py-0.5 font-heading text-sm text-brand-700">
            {t}
            <button type="button" aria-label={`شيل ${t}`} onClick={() => onChange(tags.filter((x) => x !== t))}>×</button>
          </span>
        ))}
        <input
          value={text}
          list="tag-suggestions"
          disabled={tags.length >= MAX_TAGS}
          aria-label="الـ tags"
          placeholder={tags.length >= MAX_TAGS ? "وصلت للحد الأقصى" : "اكتب كلمة واضغط Enter"}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === "," || e.key === "،") {
              e.preventDefault();
              add(text);
            }
            if (e.key === "Backspace" && !text && tags.length) onChange(tags.slice(0, -1));
          }}
          className="min-w-32 flex-1 bg-transparent outline-none"
        />
        <datalist id="tag-suggestions">
          {(cleanTag(text) ? suggestions : []).map((s) => <option key={s} value={s} />)}
        </datalist>
      </div>
      <p className="mt-1 text-sm text-muted">{tags.length} من {MAX_TAGS}</p>
    </div>
  );
}
