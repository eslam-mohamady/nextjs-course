import { Suspense } from "react";
import Link from "next/link";
import { requireVerified } from "@/lib/dal";
import { fetchApi } from "@/lib/api";
import { getToken } from "@/lib/session";
import ViewsChart from "@/components/dashboard/ViewsChart";
export const metadata={title:"لوحة الكاتب"};
async function Dashboard(){
 await requireVerified();const s=await fetchApi('/me/stats',{token:await getToken()});
 return <><h1 className="text-2xl font-bold">لوحة الكاتب</h1><p className="my-3">آخر ٣٠ يوم</p><div className="grid grid-cols-2 gap-3">{[['المشاهدات',s.views],['الإعجابات',s.likes],['التعليقات',s.comments],['متابعين جدد',s.followers]].map(([label,value])=><div key={label} className="rounded-xl border border-line bg-white p-4"><h2>{label}</h2><p className="text-3xl font-bold">{value}</p></div>)}</div>
 <h2 className="my-5 text-xl font-bold">المشاهدات اليومية</h2><p className="text-sm text-muted">الرسم بيتحدّث بالتجميع الليلي. الكروت من السجلات الحالية.</p><ViewsChart data={s.daily}/>
 <h2 className="my-4 text-xl font-bold">مقالاتي</h2><table className="w-full text-right"><thead><tr><th>المقال</th><th>مشاهدات</th><th>لايكات</th><th>تعليقات</th></tr></thead><tbody>{s.posts.map(p=><tr key={p.id} className="border-b border-line"><td className="py-3">{p.status==='published'?<Link href={`/posts/${p.slug}`}>{p.title}</Link>:p.title}</td><td>{p.views}</td><td>{p.likes_count}</td><td>{p.comments_count}</td></tr>)}</tbody></table></>;
}
export default function Page(){return <Suspense fallback={<p>بنحمّل الإحصائيات...</p>}><Dashboard/></Suspense>;}
