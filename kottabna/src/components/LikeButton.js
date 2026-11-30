"use client";

import { useState } from "react";

export default function LikeButton() {
  const [likes, setLikes] = useState(0);

  return (
    <button
      onClick={() => setLikes(likes + 1)}
      className="rounded border px-3 py-1"
    >
      👍 {likes}
    </button>
  );
}
