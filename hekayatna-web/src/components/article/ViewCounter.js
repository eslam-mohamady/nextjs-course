"use client";

import { useEffect } from "react";
import { recordView } from "@/actions/posts";

// مرة واحدة لكل جلسة متصفح. الـ Action بعيد عن كاش الصفحة.
export default function ViewCounter({ slug }) {
  useEffect(() => {
    const key = `viewed:${slug}`;
    if (sessionStorage.getItem(key)) return;
    sessionStorage.setItem(key, "1");
    let sessionId = sessionStorage.getItem("view-session");
    if (!sessionId) { sessionId = crypto.randomUUID(); sessionStorage.setItem("view-session", sessionId); }
    recordView(slug, sessionId);
  }, [slug]);
  return null;
}
