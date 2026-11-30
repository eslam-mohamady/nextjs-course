"use client";

import { useState, useTransition } from "react";
import ArticleCard from "@/components/article/ArticleCard";
import Button from "@/components/ui/Button";

export default function FollowingFeed({ initialPosts, initialCursor }) {
  const [posts, setPosts] = useState(initialPosts);
  const [cursor, setCursor] = useState(initialCursor);
  const [pending, startTransition] = useTransition();

  function loadMore() {
    startTransition(async () => {
      const res = await fetch(`/api/following?cursor=${encodeURIComponent(cursor)}`);
      if (!res.ok) return;
      const json = await res.json();
      setPosts((cur) => [...cur, ...json.data]);
      setCursor(json.next);
    });
  }

  if (posts.length === 0) return <p className="text-muted">لسه مبتتابعش حد. ادخل على بروفايل كاتب وتابعه.</p>;

  return (
    <div className="flex flex-col gap-4">
      <div className="grid gap-4 md:grid-cols-2" data-testid="following-list">
        {posts.map((p) => (
          <ArticleCard key={p.id} post={p} />
        ))}
      </div>
      {cursor && (
        <Button variant="secondary" onClick={loadMore} disabled={pending} className="self-center">
          {pending ? "لحظة..." : "حمّل المزيد"}
        </Button>
      )}
    </div>
  );
}
