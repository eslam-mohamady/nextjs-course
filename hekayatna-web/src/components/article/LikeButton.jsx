"use client";
import { useState, useOptimistic, useTransition } from "react";
import { useEchoPublic } from "@laravel/echo-react";
import "@/lib/echo";
import { toggleLike } from "@/actions/live";
export default function LikeButton({ postId, initial }) {
 const [state, setState] = useState(initial);
 const [optimistic, setOptimistic] = useOptimistic(state);
 const [pending, start] = useTransition();
 const [error, setError] = useState("");
 useEchoPublic(`post.${postId}`, "LikeToggled", e => setState(s => ({ ...s, likes_count: e.likes_count })), [postId]);
 function toggle() {
  start(async () => {
   const liked = !optimistic.liked;
   setOptimistic({ liked, likes_count: Math.max(0, optimistic.likes_count + (liked ? 1 : -1)) });
   const result = await toggleLike(postId, liked);
   if (result.error) setError(result.error); else { setState(result); setError(""); }
  });
 }
 return <div><button data-testid="like" aria-label="إعجاب" aria-pressed={optimistic.liked} disabled={pending} onClick={toggle} className="font-heading text-rose-700">{optimistic.liked ? "♥" : "♡"} <span data-testid="like-count">{optimistic.likes_count}</span></button>{error && <p role="alert">{error}</p>}</div>;
}
