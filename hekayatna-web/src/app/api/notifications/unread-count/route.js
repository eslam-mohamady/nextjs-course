import { fetchApi } from "@/lib/api";
import { getToken } from "@/lib/session";
export async function GET() {
 const token = await getToken();
 if (!token) return Response.json({}, { status:401 });
 return Response.json(await fetchApi("/notifications/unread-count",{token}));
}
