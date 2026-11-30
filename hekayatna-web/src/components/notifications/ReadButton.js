"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { markRead } from "@/actions/live";
export default function ReadButton({ id }) {
 const [pending,start]=useTransition(); const [error,setError]=useState(""); const router=useRouter();
 return <><button disabled={pending} className="block text-sm text-brand-700" onClick={()=>start(async()=>{const r=await markRead(id);if(r.error)setError(r.error);else router.refresh();})}>تعليم كمقروء</button>{error&&<p role="alert">{error}</p>}</>;
}
