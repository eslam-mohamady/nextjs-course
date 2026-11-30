"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
export default function BillingResult({id}){
 const [state,setState]=useState(null),[stopped,setStopped]=useState(false);
 useEffect(()=>{
  if(!id)return;let cancelled=false,timer;let tries=0;
  async function poll(){
   try{const r=await fetch(`/api/billing/status?id=${encodeURIComponent(id)}`);if(!r.ok)throw Error();const json=await r.json();if(cancelled)return;setState(json);if(json.active||json.status==='expired')return;}catch{}
   if(!cancelled&&++tries<20)timer=setTimeout(poll,3000);else if(!cancelled)setStopped(true);
  }
  poll();return()=>{cancelled=true;clearTimeout(timer);};
 },[id]);
 return <section><h1 className="text-2xl font-bold">نتيجة العضوية</h1><p role="status" className="my-4">{state?.active?'العضوية اتفعّلت من السيرفر':state?.status==='expired'?'العضوية انتهت':stopped?'التأكيد لسه موصلش. راجع الصفحة بعد شوية قبل ما تدفع تاني.':'مستنيين تأكيد الدفع من السيرفر...'}</p><p>صفحة النتيجة مش بتفعّل أي اشتراك. الـ webhook بس بيأكد الدفع.</p><Link className="text-brand-700" href="/">ارجع للمقالات</Link></section>;
}
