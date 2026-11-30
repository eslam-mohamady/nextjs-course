import Link from "next/link";
import { getDictionary } from "@/lib/dictionaries";
export async function generateMetadata({params}){const {lang}=await params;const d=await getDictionary(lang);return {title:d.title,alternates:{languages:{ar:'/ar',en:'/en'}}};}
export default async function Page({params}){const {lang}=await params;const d=await getDictionary(lang);return <main className="mx-auto max-w-3xl p-10"><h1 className="text-4xl font-bold">{d.title}</h1><p className="my-6 text-xl">{d.intro}</p><nav className="flex gap-5 text-brand-700"><Link href="/">{d.articles}</Link><Link href={`/${lang}/pricing`}>{d.pricing}</Link><Link href={lang==='ar'?'/en':'/ar'}>{lang==='ar'?'English':'العربية'}</Link></nav></main>;}
