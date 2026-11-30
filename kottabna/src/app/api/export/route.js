import { getPosts } from "@/lib/api";

export async function GET() {
  const posts = await getPosts();
  const rows = posts.map((p) => `${p.id},"${p.title.replaceAll('"', '""')}",${p.slug}`);
  const csv = "\uFEFFid,title,slug\n" + rows.join("\n");
  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=posts.csv",
    },
  });
}
