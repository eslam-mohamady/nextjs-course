import { fetchApi } from "@/lib/api";
export async function GET(r){const q=(r.nextUrl.searchParams.get('q')||'').slice(0,100);if(q.length<2)return Response.json({data:[]});try{const json=await fetchApi(`/search?q=${encodeURIComponent(q)}`);return Response.json({data:json.data.slice(0,5).map(p=>({slug:p.slug,title:p.title}))});}catch{return Response.json({data:[]},{status:502});}}
