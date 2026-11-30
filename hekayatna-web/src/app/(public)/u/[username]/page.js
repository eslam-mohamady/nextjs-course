import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import ArticleCard from "@/components/article/ArticleCard";
import FollowButton from "@/components/FollowButton";
import Avatar from "@/components/ui/Avatar";
import Skeleton from "@/components/ui/Skeleton";
import { fetchApi } from "@/lib/api";
import { getUser } from "@/lib/dal";
import { getToken } from "@/lib/session";
import { getAuthorPosts, getProfile } from "@/lib/queries";

export async function generateMetadata({ params }) {
  const { username } = await params;
  const profile = await getProfile(username);
  if (!profile) return { title: "مش موجود" };
  return { title: profile.name, description: profile.bio ?? undefined };
}

async function Header({ username }) {
  const profile = await getProfile(username);
  if (!profile) notFound();
  return (
    <div className="flex items-center gap-4">
      <Avatar user={profile} size={72} />
      <div className="flex-1">
        <h1 className="text-2xl font-bold">{profile.name}</h1>
        <p className="text-base text-muted" dir="ltr">@{profile.username}</p>
        {profile.bio && <p className="text-base">{profile.bio}</p>}
        <p className="text-base text-muted">
          {profile.posts_count} مقال · {profile.followers_count} متابع · {profile.following_count} بيتابع
        </p>
      </div>
      {/* خاص بالزائر: dynamic في Suspense، والباقي static shell متخزّن */}
      <Suspense fallback={<Skeleton className="h-10 w-28" />}>
        <FollowSlot profile={profile} />
      </Suspense>
    </div>
  );
}

async function FollowSlot({ profile }) {
  const me = await getUser();
  if (!me) return <Link href={`/login?next=/u/${profile.username}`} className="rounded-lg bg-brand-700 px-4 py-2 font-heading font-bold text-white">تابع</Link>;
  if (me.id === profile.id) return <Link href="/dashboard/settings" className="rounded-lg border border-line px-4 py-2 font-heading">تعديل البروفايل</Link>;

  const state = await fetchApi(`/users/${profile.id}/follow`, { token: await getToken() });
  return (
    <FollowButton
      userId={profile.id}
      username={profile.username}
      initialFollowing={state.following}
      initialCount={state.followers_count}
    />
  );
}

async function Posts({ username }) {
  const posts = await getAuthorPosts(username);
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {posts.map((p) => (
        <ArticleCard key={p.id} post={p} />
      ))}
    </div>
  );
}

async function Profile({ params }) {
  const { username } = await params;
  return (
    <>
      <Header username={username} />
      <h2 className="mt-8 mb-3 text-xl font-bold">المقالات</h2>
      <Posts username={username} />
    </>
  );
}

export default function Page({ params }) {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <Suspense fallback={<Skeleton className="h-32" />}>
        <Profile params={params} />
      </Suspense>
    </main>
  );
}
