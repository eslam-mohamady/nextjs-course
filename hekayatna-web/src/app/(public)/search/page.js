import { Suspense } from "react";
import Link from "next/link";
import { fetchApi } from "@/lib/api";
import ArticleCard from "@/components/article/ArticleCard";
export const metadata={title:"البحث",robots:{index:false,follow:true}};
async function Results({searchParams}){
 const p=await searchParams;const q=String(p.q||'').slice(0,100);const tag=String(p.tag||'').slice(0,80);const sort=p.sort==='relevance'?'relevance':'latest';
 const qs=new URLSearchParams({q,tag,sort,page:String(Number(p.page)||1)});const json=await fetchApi(`/search?${qs}`);
 return <main className="mx-auto max-w-5xl p-6"><h1 className="text-3xl font-bold">نتائج البحث: {q}</h1><form className="my-5 flex flex-wrap gap-3"><input name="q" aria-label="كلمة البحث" defaultValue={q} className="rounded border p-2"/><input name="tag" aria-label="تاج" defaultValue={tag} placeholder="tag" className="rounded border p-2"/><select aria-label="الترتيب" name="sort" defaultValue={sort}><option value="latest">الأحدث</option><option value="relevance">الأقرب للعنوان</option></select><button>ابحث</button></form>
 <p>{json.meta.total} نتيجة</p><div className="mt-4 grid gap-4 md:grid-cols-3">{json.data.map(p=><ArticleCard key={p.id} post={p}/>)}</div>{json.meta.current_page<json.meta.last_page&&<Link href={`?${new URLSearchParams({...Object.fromEntries(qs),page:String(json.meta.current_page+1)})}`}>التالي</Link>}</main>;
}
export default function Page(props){return <Suspense fallback={<p>بندور على المقالات...</p>}><Results {...props}/></Suspense>;}
