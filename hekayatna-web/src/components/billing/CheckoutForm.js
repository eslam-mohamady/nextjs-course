"use client";
import { useActionState } from "react";
import { checkout } from "@/actions/billing";
export default function CheckoutForm({plan,labels}){
 const [state,action,pending]=useActionState(checkout,{});
 const l=labels||{first:"الاسم الأول",last:"اسم العيلة",phone:"رقم التليفون",buy:"ادفع بكارت اختبار"};
 return <form action={action} className="mt-4 flex flex-col gap-3"><input type="hidden" name="plan_id" value={plan.id}/>
  <label>{l.first}<input className="block w-full rounded border p-2" name="first_name" required /></label>
  <label>{l.last}<input className="block w-full rounded border p-2" name="last_name" required /></label>
  <label>{l.phone}<input className="block w-full rounded border p-2" name="phone_number" type="tel" required /></label>
  <button disabled={pending} className="rounded-lg bg-brand-700 p-3 text-white">{pending?"...":l.buy}</button>
  {state.error&&<p role="alert" className="text-red-700">{state.error}</p>}
 </form>;
}
