import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import ArticleCard from "@/components/article/ArticleCard";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Skeleton from "@/components/ui/Skeleton";
import { getLatestPosts, getPopularAuthors, getTags } from "@/lib/queries";

async function Featured() {
  const [post] = await getLatestPosts();
  return (
    <Link href={`/posts/${post.slug}`} className="relative block overflow-hidden rounded-2xl">
      <div className="relative aspect-[21/9]">
        <Image src={post.cover_path} alt="" fill priority sizes="100vw" className="object-cover" />
      </div>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 p-6 text-white">
        {post.is_premium && <Badge tone="premium">🔒 للمشتركين</Badge>}
        <h2 className="mt-1 text-3xl font-bold">{post.title}</h2>
        <p className="text-base opacity-90">{post.author.name}</p>
      </div>
    </Link>
  );
}

async function Latest() {
  const posts = await getLatestPosts();
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {posts.slice(1).map((p) => (
        <ArticleCard key={p.id} post={p} />
      ))}
    </div>
  );
}

async function Authors() {
  const authors = await getPopularAuthors();
  return (
    <ul className="flex flex-col gap-3">
      {authors.map((a) => (
        <li key={a.id}>
          <Link href={`/u/${a.username}`} className="flex items-center gap-2 font-heading text-base">
            <Avatar user={a} size={36} />
            <span>{a.name}</span>
            <span className="ms-auto text-sm text-muted">{a.followers_count} متابع</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

async function Tags() {
  const tags = await getTags();
  return (
    <div className="flex flex-wrap gap-2">
      {tags.map((t) => (
        <Link key={t.id} href={`/tags/${t.slug}`}>
          <Badge tone="brand">{t.name}</Badge>
        </Link>
      ))}
    </div>
  );
}

export default function HomePage() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-6">
      <Suspense fallback={<Skeleton className="aspect-[21/9]" />}>
        <Featured />
      </Suspense>
      <div className="grid gap-8 md:grid-cols-[1fr_260px]">
        <section>
          <h2 className="mb-3 text-2xl font-bold">أحدث المقالات</h2>
          <Suspense fallback={<Skeleton className="h-96" />}>
            <Latest />
          </Suspense>
        </section>
        <aside className="flex flex-col gap-6">
          <section>
            <h2 className="mb-3 text-xl font-bold">أشهر الكتّاب</h2>
            <Suspense fallback={<Skeleton className="h-48" />}>
              <Authors />
            </Suspense>
          </section>
          <section>
            <h2 className="mb-3 text-xl font-bold">أكتر التاجات</h2>
            <Suspense fallback={<Skeleton className="h-16" />}>
              <Tags />
            </Suspense>
          </section>
        </aside>
      </div>
    </main>
  );
}
