"use client";
import Link from "next/link";
import { useEffect,useState } from "react";
export default function SearchBox(){const[q,setQ]=useState(''),[items,setItems]=useState([]);
 useEffect(()=>{if(q.trim().length<2)return;const controller=new AbortController();const timer=setTimeout(()=>fetch(`/api/search?q=${encodeURIComponent(q)}`,{signal:controller.signal}).then(r=>r.json()).then(j=>setItems(j.data)).catch(()=>{}),300);return()=>{clearTimeout(timer);controller.abort();};},[q]);
 return <div className="relative mx-4 hidden flex-1 md:block"><form action="/search"><input name="q" type="search" value={q} onChange={e=>setQ(e.target.value)} placeholder="ابحث عن مقال أو كاتب..." aria-label="بحث" className="w-full rounded-lg border border-line bg-stone-50 px-3 py-1.5"/></form>{q.trim().length>=2&&items.length>0&&<div className="absolute z-40 w-full rounded border border-line bg-white p-3 shadow-lg">{items.map(p=><Link onClick={()=>{setQ('');setItems([]);}} className="block p-2" key={p.slug} href={`/posts/${p.slug}`}>{p.title}</Link>)}</div>}</div>;
}
