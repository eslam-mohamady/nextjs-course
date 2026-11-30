import { getToken } from "@/lib/session";
export async function POST(request) {
  const token = await getToken();
  if (!token) return Response.json({ message: "Unauthenticated" }, { status: 401 });
  // منع طلب تفويض cross-origin. التوكن عمره ما بيخرج للمتصفح.
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) return new Response(null, { status: 403 });
  const form = await request.formData();
  const res = await fetch(`${process.env.API_URL}/broadcasting/auth`, {
    method: "POST", headers: { Accept: "application/json", Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ socket_id: form.get("socket_id"), channel_name: form.get("channel_name") }),
  });
  return new Response(await res.text(), { status: res.status, headers: { "Content-Type": "application/json" } });
}
