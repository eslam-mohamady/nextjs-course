import { Suspense } from "react";
import { getDictionary } from "@/lib/dictionaries";
import { fetchApi } from "@/lib/api";
import CheckoutForm from "@/components/billing/CheckoutForm";
async function Plans({params}){const {lang}=await params;const d=await getDictionary(lang);const {data}=await fetchApi('/plans');return <main className="mx-auto max-w-xl p-8"><h1 className="text-3xl font-bold">{d.pricing}</h1><p className="my-5">{d.notice}</p>{data.map(p=><section key={p.id} className="rounded-xl border border-line bg-white p-6"><p>{new Intl.NumberFormat(lang,{style:'currency',currency:'EGP'}).format(p.price_cents/100)} / {p.days} {d.days}</p><CheckoutForm plan={p} labels={d}/></section>)}</main>;}
export default function Page(props){return <Suspense fallback={<p>...</p>}><Plans {...props}/></Suspense>;}
