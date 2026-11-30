"use client";

import { useOptimistic, useState, useTransition } from "react";
import { followAction } from "@/actions/social";
import Button from "@/components/ui/Button";

export default function FollowButton({ userId, username, initialFollowing, initialCount }) {
  const [state, setState] = useState({ following: initialFollowing, count: initialCount });
  const [optimistic, setOptimistic] = useOptimistic(state, (cur, next) => next);
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();

  function toggle() {
    const want = !state.following;
    setError("");
    startTransition(async () => {
      // الزرار بيتغيّر فورًا. لو الـ Action فشلت الـ optimistic بيرجع لوحده.
      setOptimistic({ following: want, count: state.count + (want ? 1 : -1) });
      const res = await followAction(userId, username, want);
      if (res.ok) setState({ following: res.following, count: res.followers_count });
      else setError(res.error);
    });
  }

  return (
    <div className="flex items-center gap-3">
      <Button onClick={toggle} disabled={pending} variant={optimistic.following ? "secondary" : "primary"}>
        {optimistic.following ? "بتتابعه" : "تابع"}
      </Button>
      <span data-testid="followers-count" className="font-heading text-base">{optimistic.count} متابع</span>
      {error && <span role="alert" className="text-sm text-red-600">{error}</span>}
    </div>
  );
}
