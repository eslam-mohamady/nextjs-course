"use client";

import { useActionState, useOptimistic } from "react";
import { addComment } from "@/app/(app)/blog/[slug]/actions";
import SubmitButton from "@/components/SubmitButton";

export default function CommentSection({ slug, comments }) {
  const [state, formAction] = useActionState(addComment, { errors: {} });
  const [list, addOptimistic] = useOptimistic(comments, (current, body) => [
    { id: "tmp", body, pending: true },
    ...current,
  ]);

  async function submit(formData) {
    addOptimistic(formData.get("body"));
    await formAction(formData);
  }

  return (
    <section className="mt-6">
      <h2>التعليقات</h2>
      <form action={submit} className="flex flex-col gap-2">
        <input type="hidden" name="slug" value={slug} />
        <textarea name="body" className="rounded border p-2" />
        {state.errors?.body && <p className="text-red-600">{state.errors.body[0]}</p>}
        <SubmitButton />
      </form>
      <ul>
        {list.map((c) => (
          <li key={c.id} style={{ opacity: c.pending ? 0.5 : 1 }}>
            {c.body}
          </li>
        ))}
      </ul>
    </section>
  );
}
