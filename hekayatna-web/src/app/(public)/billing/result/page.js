import { Suspense } from "react";
import BillingResult from "@/components/billing/BillingResult";
async function Result({searchParams}){return <BillingResult id={(await searchParams).subscription}/>;}
export default function Page(props){return <main className="mx-auto max-w-xl p-8"><Suspense fallback={<p>لحظة...</p>}><Result {...props}/></Suspense></main>;}
