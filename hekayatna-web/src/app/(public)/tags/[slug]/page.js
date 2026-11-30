import { Suspense } from "react";
import { notFound } from "next/navigation";
import ArticleCard from "@/components/article/ArticleCard";
import Skeleton from "@/components/ui/Skeleton";
import { decodeParam } from "@/lib/utils";
import { getTag, getTagPosts } from "@/lib/queries";

export async function generateMetadata({ params }) {
  const slug = decodeParam((await params).slug);
  const tag = await getTag(slug);
  return tag ? { title: `#${tag.name}`, description: `مقالات عن ${tag.name}` } : { title: "مش موجود" };
}

async function TagPosts({ params }) {
  const slug = decodeParam((await params).slug);
  const tag = await getTag(slug);
  if (!tag) notFound();
  const posts = await getTagPosts(slug);
  return (
    <>
      <h1 className="text-3xl font-bold">#{tag.name}</h1>
      <p className="text-base text-muted">{tag.posts_count} مقال</p>
      <div className="grid gap-4 md:grid-cols-3">
        {posts.map((p) => <ArticleCard key={p.id} post={p} />)}
      </div>
    </>
  );
}

export default function TagPage({ params }) {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-8">
      <Suspense fallback={<Skeleton className="h-64 w-full" />}>
        <TagPosts params={params} />
      </Suspense>
    </main>
  );
}
