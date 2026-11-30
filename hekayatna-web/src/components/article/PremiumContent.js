import Link from "next/link";
import { generateHTML } from "@tiptap/html";
import { fetchApi } from "@/lib/api";
import { getToken } from "@/lib/session";
import { baseExtensions, withHeadingIds } from "@/lib/tiptap";
export default async function PremiumContent({ slug }) {
 const token=await getToken();
 const {data}=await fetchApi(`/posts/${encodeURIComponent(slug)}`,{token,cache:"no-store"});
 if(data.locked)return <div className="rounded-xl border border-line bg-white p-6"><p>{data.excerpt}</p><p className="mt-4 font-bold">المقال ده للأعضاء. اشترك لقراءة الباقي.</p><Link className="text-brand-700 underline" href="/pricing">شوف خطط العضوية</Link></div>;
 const {doc}=withHeadingIds(data.content);
 return <div className="prose prose-lg max-w-none" dangerouslySetInnerHTML={{__html:generateHTML(doc,baseExtensions)}}/>;
}
