import { Suspense } from "react";
import { fetchApi } from "@/lib/api";
import CheckoutForm from "@/components/billing/CheckoutForm";
async function Plans(){const {data}=await fetchApi("/plans");return <main className="mx-auto max-w-2xl p-8"><h1 className="text-3xl font-bold">عضوية حكاياتنا</h1><p className="my-4">دفعة واحدة لكل مدة، من غير تجديد تلقائي. البيئة دي للاختبار فقط.</p>{data.map(p=><section key={p.id} className="rounded-xl border border-line bg-white p-6"><h2 className="text-xl font-bold">{p.name}</h2><p>{new Intl.NumberFormat('ar-EG',{style:'currency',currency:'EGP'}).format(p.price_cents/100)} / {p.days} يوم</p><CheckoutForm plan={p}/></section>)}</main>;}
export default function Page(){return <Suspense fallback={<p>بنحمّل الخطط...</p>}><Plans/></Suspense>;}
