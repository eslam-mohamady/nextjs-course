"use client";
import Link from "next/link";
import { useActionState, useOptimistic, useState, useTransition } from "react";
import { useEchoPublic } from "@laravel/echo-react";
import "@/lib/echo";
import { addComment, deleteComment } from "@/actions/live";
import RelativeTime from "@/components/article/RelativeTime";

const merge = (rows, c) => rows.some(r => r.id === c.id) ? rows : [c, ...rows];
function CommentForm({ postId, parentId, user, onOptimistic, onSaved }) {
 const [state, action, pending] = useActionState(async (previous, form) => {
  const body = String(form.get("body") || "").trim();
  if (body) onOptimistic({ id: `pending-${crypto.randomUUID()}`, body, parent_id: parentId, author: user, pending: true });
  const result = await addComment(postId, previous, form);
  if (result.comment) onSaved(result.comment);
  return result;
 }, {});
 return <form action={action} className="my-3 flex flex-col gap-2">
  <input type="hidden" name="parent_id" value={parentId || ""} />
  <label className="font-heading">{parentId ? "اكتب رد" : "اكتب تعليق"}<textarea aria-label={parentId ? "اكتب رد" : "اكتب تعليق"} name="body" required maxLength={1000} className="mt-2 block w-full rounded-lg border border-line p-3" /></label>
  <button disabled={pending} className="self-start rounded-lg bg-brand-700 px-4 py-2 text-white">{pending ? "جاري الإرسال" : parentId ? "ابعت الرد" : "ابعت التعليق"}</button>
  {state.error && <p role="alert" className="text-red-700">{state.error}</p>}
 </form>;
}
export default function CommentsSection({ initial, postId, slug, user, authorId }) {
 const [rows, setRows] = useState(initial.data);
 const [cursor, setCursor] = useState(initial.next);
 const [optimistic, addOptimistic] = useOptimistic(rows, merge);
 const [replyTo, setReplyTo] = useState(null);
 const [replies, setReplies] = useState({});
 const [replyCursors, setReplyCursors] = useState({});
 const [pending, start] = useTransition();
 const [error, setError] = useState("");
 function saved(c) {
  if (c.parent_id) { setReplies(old => ({ ...old, [c.parent_id]: merge(old[c.parent_id] || [], c) })); }
  else setRows(old => merge(old, c));
 }
 useEchoPublic(`post.${postId}`, "CommentCreated", e => saved(e.comment), [postId]);
 async function more() {
  try { const res = await fetch(`/api/comments?slug=${encodeURIComponent(slug)}&cursor=${encodeURIComponent(cursor)}`); if (!res.ok) throw Error(); const json = await res.json(); setRows(old => json.data.reduce((all,c) => merge(all,c),old)); setCursor(json.next); }
  catch { setError("معرفناش نحمّل التعليقات"); }
 }
 async function loadReplies(id, cursor = "") {
  try { const res = await fetch(`/api/comments?parent=${id}&cursor=${encodeURIComponent(cursor)}`); if (!res.ok) throw Error(); const json = await res.json(); setReplies(old => ({ ...old, [id]: json.data.reduce((all,c) => merge(all,c), old[id] || []) })); setReplyCursors(old => ({ ...old, [id]: json.next })); setRows(old => old.map(c => c.id === id ? { ...c, replies_count: Math.max(c.replies_count || 0, json.data.length) } : c)); }
  catch { setError("معرفناش نحمّل الردود"); }
 }
 function remove(c) { start(async () => { const res = await deleteComment(postId,c.id); if (res.error) setError(res.error); else { setRows(old => old.filter(r => r.id !== c.id)); setReplies(old => Object.fromEntries(Object.entries(old).map(([k,v]) => [k,v.filter(r => r.id !== c.id)]))); } }); }
 function row(c, isReply = false) {
  return <div key={c.id} data-testid="comment" className={`my-3 rounded-lg border border-line bg-white p-4 ${c.pending ? "opacity-50" : ""}`}>
   <p className="font-heading font-bold">{c.author?.name}</p>
   <p className="whitespace-pre-wrap break-words">{c.body}</p>
   {c.created_at && <RelativeTime date={c.created_at} />}
   {!c.pending && <div className="mt-2 flex gap-3 text-sm text-brand-700">
    {!isReply && user && <button onClick={() => setReplyTo(replyTo === c.id ? null : c.id)}>رد</button>}
    {!isReply && <button onClick={() => loadReplies(c.id)}>عرض الردود ({c.replies_count ?? 0})</button>}
    {user && (user.id === c.author?.id || user.id === authorId) && <button disabled={pending} onClick={() => remove(c)}>امسح</button>}
   </div>}
   {!isReply && replyTo === c.id && <CommentForm postId={postId} parentId={c.id} user={user} onOptimistic={addOptimistic} onSaved={saved} />}
   {!isReply && <div className="mr-4">{[...(replies[c.id] || []), ...optimistic.filter(r => r.parent_id === c.id && r.pending)].map(r => row(r,true))}{replyCursors[c.id] && <button onClick={() => loadReplies(c.id,replyCursors[c.id])}>ردود أكتر</button>}</div>}
  </div>;
 }
 return <section id="comments" className="mt-10" aria-label="التعليقات"><h2 className="text-2xl font-bold">التعليقات</h2>
  {user ? <CommentForm postId={postId} user={user} onOptimistic={addOptimistic} onSaved={saved} /> : <Link href="/login">سجّل دخولك عشان تعلّق</Link>}
  {error && <p role="alert">{error}</p>}
  {optimistic.filter(c => !c.parent_id).map(c => row(c))}
  {cursor && <button onClick={more}>حمّل المزيد</button>}
 </section>;
}
