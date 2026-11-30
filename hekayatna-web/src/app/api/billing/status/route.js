import { fetchApi } from "@/lib/api";
import { getToken } from "@/lib/session";
export async function GET(request){
 const token=await getToken();if(!token)return Response.json({},{status:401});
 const id=request.nextUrl.searchParams.get('id');if(!/^\d+$/.test(id||''))return Response.json({},{status:400});
 try{return Response.json(await fetchApi(`/subscriptions/${id}`,{token,cache:'no-store'}));}catch(e){return Response.json({},{status:e.status||502});}
}
