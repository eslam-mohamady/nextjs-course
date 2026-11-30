"use client";
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { useEcho } from "@laravel/echo-react";
import "@/lib/echo";
import { markRead } from "@/actions/live";
export function notificationHref(n) { return n.post ? `/posts/${encodeURIComponent(n.post.slug)}` : `/u/${encodeURIComponent(n.actor.username)}`; }
export function notificationText(n) { return `${n.actor.name} ${n.kind === "follow" ? "تابعك" : n.kind === "reply" ? "رد على تعليقك" : "علّق على مقالك"}`; }
export default function NotificationBell({ userId }) {
 const [data,setData] = useState({ data: [], unread_count: 0 });
 const [open,setOpen] = useState(false);
 const [toast,setToast] = useState("");
 const [error,setError] = useState("");
 const [pending,start] = useTransition();
 useEffect(() => { fetch("/api/notifications").then(r => { if(!r.ok) throw Error();return r.json(); }).then(setData).catch(() => setError("الإشعارات مش متاحة")); },[]);
 useEcho(`user.${userId}`, "NotificationCreated", e => { setData(d => ({ ...d, unread_count: e.unread_count, data: [e.notification,...d.data.filter(n=>n.id!==e.notification.id)].slice(0,10) })); setToast(notificationText(e.notification)); },[userId]);
 useEcho(`user.${userId}`, "NotificationsRead", e => setData(d => ({ ...d, unread_count:e.unread_count, data:d.data.map(n=>({...n,read:e.unread_count===0?true:n.read})) })),[userId]);
 useEffect(() => { if (!toast) return; const id=setTimeout(()=>setToast(""),4000); return ()=>clearTimeout(id); },[toast]);
 return <div className="relative font-heading text-sm">
  <button data-testid="bell" aria-expanded={open} onClick={()=>setOpen(!open)}>إشعارات <span data-testid="unread-count">{data.unread_count}</span></button>
  {toast && <p role="status" className="fixed bottom-4 left-4 z-50 rounded-lg bg-brand-700 p-4 text-white">{toast}</p>}
  {open && <div className="absolute left-0 z-40 mt-3 w-80 rounded-xl border border-line bg-white p-4 shadow-lg">
   {error && <p role="alert">{error}</p>}
   {data.data.map(n=><Link key={n.id} href={notificationHref(n)} className={`my-2 block border-b border-line p-2 ${n.read?"text-muted":"font-bold"}`}>{notificationText(n)}</Link>)}
   {!data.data.length && <p>مفيش إشعارات لسه</p>}
   <button disabled={pending} onClick={()=>start(async()=>{ const r=await markRead(); if(r.error) setError(r.error); else setData(d=>({...d,unread_count:r.unread_count,data:d.data.map(n=>({...n,read:true}))})); })}>تعليم الكل كمقروء</button>
   <Link className="mt-3 block text-brand-700" href="/dashboard/notifications">كل الإشعارات</Link>
  </div>}
 </div>;
}
