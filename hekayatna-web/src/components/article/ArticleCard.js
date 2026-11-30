import Image from "next/image";
import Link from "next/link";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Card from "@/components/ui/Card";

import RelativeTime from "@/components/article/RelativeTime";

// Server Component: مفيهوش hooks. اللايك بس هو الـ Client.
export default function ArticleCard({ post }) {
  return (
    <Card className="flex flex-col overflow-hidden">
      {post.cover_path && (
        <Link href={`/posts/${post.slug}`} className="relative block aspect-video">
          <Image
            src={post.cover_path}
            alt=""
            fill
            sizes="(min-width: 768px) 33vw, 100vw"
            className="object-cover"
          />
        </Link>
      )}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-2 text-sm text-muted">
          <Avatar user={post.author} size={24} />
          <Link href={`/u/${post.author.username}`} className="font-heading">
            {post.author.name}
          </Link>
          <RelativeTime date={post.published_at} />
        </div>
        <h3 className="text-xl font-bold leading-snug">
          <Link href={`/posts/${post.slug}`}>{post.title}</Link>
        </h3>
        <p className="line-clamp-2 text-base text-muted">{post.excerpt}</p>
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
          {post.is_premium && <Badge tone="premium">🔒 للمشتركين</Badge>}
          {post.tags.map((t) => (
            <Badge key={t.id}>{t.name}</Badge>
          ))}
          <span className="text-sm text-muted">{post.reading_minutes} د قراءة</span>
          <span className="ms-auto">
            <Link href={`/posts/${post.slug}`} aria-label="افتح المقال للتفاعل">♡ {post.likes_count}</Link>
          </span>
        </div>
      </div>
    </Card>
  );
}
