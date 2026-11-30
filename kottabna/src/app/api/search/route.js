export async function GET(request) {
  const q = new URL(request.url).searchParams.get("q") ?? "";
  const res = await fetch(`${process.env.API_URL}/posts?search=${encodeURIComponent(q)}`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  const posts = await res.json();
  return Response.json(posts.map((p) => ({ id: p.id, title: p.title, slug: p.slug })));
}
