import { Suspense } from "react";
import Link from "next/link";
import SearchBox from "@/components/SearchBox";
import { getPosts } from "@/lib/api";

async function PostList() {
  const posts = await getPosts();

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => (
        <article
          key={post.id}
          className="rounded-xl border p-5 shadow-sm transition hover:shadow-md"
        >
          <h2 className="text-xl font-bold">
            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
          </h2>
          <p className="line-clamp-3 text-gray-600 dark:text-gray-300">{post.body}</p>
          <p className="text-sm">{post.published_at}</p>
        </article>
      ))}
    </div>
  );
}

export default function BlogPage() {
  return (
    <div>
      <h1>كل المقالات</h1>
      <SearchBox />
      <Suspense fallback={<p>جاري التحميل...</p>}>
        <PostList />
      </Suspense>
    </div>
  );
}
