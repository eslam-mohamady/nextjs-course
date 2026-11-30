export async function POST(request) {
  const metric = await request.json();
  console.log("vital", metric.name, Math.round(metric.value));
  return new Response(null, { status: 204 });
}
