export async function POST(request) {
  const data = await request.json();
  const q = new URL(request.url).searchParams.get("q");
  return Response.json({ received: data, q });
}
