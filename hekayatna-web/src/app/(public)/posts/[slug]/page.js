import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { generateHTML } from "@tiptap/html";
import PremiumContent from "@/components/article/PremiumContent";
import LiveLike from "@/components/article/LiveLike";
import Comments from "@/components/comments/Comments";
import PostActions from "@/components/article/PostActions";
import ReadingProgress from "@/components/article/ReadingProgress";
import TableOfContents from "@/components/article/TableOfContents";
import ViewCounter from "@/components/article/ViewCounter";
import Avatar from "@/components/ui/Avatar";
import Badge from "@/components/ui/Badge";
import Skeleton from "@/components/ui/Skeleton";
import { decodeParam } from "@/lib/utils";
import { getPost, getTopSlugs } from "@/lib/queries";
import { baseExtensions, plainText, withHeadingIds } from "@/lib/tiptap";

// الوصف: المقتطف، ولو مش موجود أول 160 حرف من النص
const describe = (post) => post.excerpt || plainText(post.content ?? { content: [] }).slice(0, 160) || post.title;

export async function generateStaticParams() {
  return (await getTopSlugs(50)).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const slug = decodeParam((await params).slug);
  const post = await getPost(slug);
  if (!post) return { title: "مش موجود" };
  return {
    title: post.title,
    description: describe(post),
    alternates: { canonical: `/posts/${slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: describe(post),
      publishedTime: post.published_at,
      authors: [post.author.name],
      locale: "ar_EG",
    },
  };
}

// JSON-LD: الـ "<" بتتهرّب عشان النص ميقدرش يقفل وسم الـ script
function JsonLd({ post, url }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: post.title,
    description: describe(post),
    image: post.cover_path ? [post.cover_path] : undefined,
    datePublished: post.published_at,
    inLanguage: "ar",
    mainEntityOfPage: url,
    author: { "@type": "Person", name: post.author.name, url: `${process.env.NEXT_PUBLIC_SITE_URL}/u/${post.author.username}` },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

async function Article({ params }) {
  const slug = decodeParam((await params).slug);
  const post = await getPost(slug);
  if (!post) notFound();

  // HTML بيتولّد من الـ JSON بنفس الـ extensions: أي عنصر مش معروف بيتشال. مفيش script.
  const { doc, toc } = post.content ? withHeadingIds(post.content) : { doc: null, toc: [] };
  const html = doc ? generateHTML(doc, baseExtensions) : "";
  const url = `${process.env.NEXT_PUBLIC_SITE_URL}/posts/${slug}`;

  return (
    <main id="main" className="mx-auto grid max-w-5xl gap-8 px-4 py-8 lg:grid-cols-[1fr_220px]">
      <JsonLd post={post} url={url} />
      <ReadingProgress targetId="article-body" />
      <ViewCounter slug={slug} />
      <article id="article-body" className="min-w-0">
        <header className="mb-6 flex flex-col gap-3">
          <div className="flex flex-wrap gap-2">
            {post.is_premium && <Badge tone="premium">🔒 للمشتركين</Badge>}
            {post.tags.map((t) => (
              <Link key={t.id} href={`/tags/${t.slug}`}><Badge tone="brand">{t.name}</Badge></Link>
            ))}
          </div>
          <h1 className="text-3xl font-bold leading-snug md:text-4xl">{post.title}</h1>
          <div className="flex items-center gap-2 text-base text-muted">
            <Avatar user={post.author} size={32} />
            <Link href={`/u/${post.author.username}`} className="font-heading font-bold text-ink">{post.author.name}</Link>
            <time dateTime={post.published_at}>{new Intl.DateTimeFormat("ar-EG", { dateStyle: "long", timeZone: "Africa/Cairo" }).format(new Date(post.published_at))}</time>
            <span>· {post.reading_minutes} د قراءة</span>
          </div>
        </header>

        {post.cover_path && (
          <div className="relative mb-6 aspect-[16/9] overflow-hidden rounded-xl">
            <Image src={post.cover_path} alt={`غلاف: ${post.title}`} fill priority sizes="(min-width: 1024px) 700px, 100vw" className="object-cover" />
          </div>
        )}

        {post.is_premium ? (
          <Suspense fallback={<p>بنتأكد من العضوية...</p>}><PremiumContent slug={slug}/></Suspense>
        ) : (
          <div className="prose prose-lg prose-stone max-w-none prose-headings:font-heading" dangerouslySetInnerHTML={{ __html: html }} />
        )}

        <div className="mt-8">
          <Suspense fallback={<Skeleton className="h-10 w-full" />}>
            <LiveLike postId={post.id} count={post.likes_count} />
            <PostActions slug={slug} title={post.title} likes={post.likes_count} />
          </Suspense>
        </div>
        <Suspense fallback={<p>بنحمّل التعليقات...</p>}><Comments post={post} /></Suspense>
      </article>
      <aside className="hidden lg:block">
        <div className="sticky top-6">
          <Suspense fallback={null}>
            <TableOfContents items={toc} />
          </Suspense>
        </div>
      </aside>
    </main>
  );
}

export default function PostPage({ params }) {
  return (
    <Suspense fallback={<main className="mx-auto max-w-3xl px-4 py-8"><Skeleton className="h-96 w-full" /></main>}>
      <Article params={params} />
    </Suspense>
  );
}
