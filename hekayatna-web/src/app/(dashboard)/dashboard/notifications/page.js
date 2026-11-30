import { Suspense } from "react";
import Link from "next/link";
import { requireUser } from "@/lib/dal";
import { getToken } from "@/lib/session";
import { fetchApi } from "@/lib/api";
import ReadButton from "@/components/notifications/ReadButton";
async function Notifications({ searchParams }) {
 await requireUser();
 const cursor = (await searchParams).cursor;
 const json = await fetchApi(`/notifications${cursor ? `?cursor=${encodeURIComponent(cursor)}` : ""}`, { token:await getToken() });
 return <><h1 className="mb-4 text-2xl font-bold">الإشعارات</h1>{json.data.map(n=><div key={n.id} className="mb-3 rounded-lg border border-line bg-white p-4">
  <Link href={n.post ? `/posts/${encodeURIComponent(n.post.slug)}` : `/u/${encodeURIComponent(n.actor.username)}`} className={n.read?"text-muted":"font-bold"}>{n.actor.name}: {n.kind==="follow"?"تابعك":n.kind==="reply"?"رد على تعليقك":"علّق على مقالك"}</Link>
  {n.excerpt && <p>{n.excerpt}</p>}{n.read?<p>مقروء</p>:<ReadButton id={n.id} />}
 </div>)}{!json.data.length&&<p>مفيش إشعارات لسه</p>}{json.next&&<Link href={`?cursor=${encodeURIComponent(json.next)}`}>التالي</Link>}</>;
}
export default function Page(props) { return <Suspense fallback={<p>بنحمّل الإشعارات...</p>}><Notifications {...props}/></Suspense>; }
