import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getPost, getRelated, getComments } from "@/lib/api";
import JsonLd from "@/components/JsonLd";
import CommentSection from "@/components/CommentSection";
import LikeButton from "@/components/LikeButton";
import LazyChart from "@/components/LazyChart";
import SaveButton from "@/components/SaveButton";

async function Comments({ slug }) {
  const comments = await getComments(slug);
  return <CommentSection slug={slug} comments={comments} />;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) return { title: "المقال مش موجود" };
  const description = post.body.slice(0, 150);
  return {
    title: post.title,
    description,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      title: post.title,
      description,
      url: `/blog/${slug}`,
      type: "article",
      publishedTime: post.published_at,
    },
    twitter: { card: "summary_large_image" },
  };
}

export default async function PostPage({ params }) {
  const { slug } = await params;
  const [post, related] = await Promise.all([getPost(slug), getRelated(slug)]);
  if (!post) notFound();

  return (
    <article>
      <JsonLd post={post} />
      <h1>{post.title}</h1>
      <p>{post.body}</p>
      <div className="mt-4 flex gap-2">
        <LikeButton />
        <SaveButton slug={post.slug} />
      </div>
      <LazyChart data={[3, 5, 2, 8, 6, 9, 4]} />
      <Suspense fallback={<p>جاري تحميل التعليقات...</p>}>
        <Comments slug={slug} />
      </Suspense>
      <h2 className="mt-6">مقالات مرتبطة</h2>
      <ul>
        {related.map((p) => (
          <li key={p.id}>
            <Link href={`/blog/${p.slug}`}>{p.title}</Link>
          </li>
        ))}
      </ul>
    </article>
  );
}
