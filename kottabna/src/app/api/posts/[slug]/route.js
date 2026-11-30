import { getPost } from "@/lib/api";

export async function GET(request, { params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) {
    return Response.json({ error: "المقال مش موجود" }, { status: 404 });
  }
  return Response.json(post, { headers: { "Cache-Control": "public, max-age=60" } });
}
