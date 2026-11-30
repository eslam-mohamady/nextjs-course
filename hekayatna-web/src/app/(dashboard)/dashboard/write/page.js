import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import WriteForm from "@/components/editor/WriteForm";
import Skeleton from "@/components/ui/Skeleton";
import { ApiError, fetchApi } from "@/lib/api";
import { requireVerified } from "@/lib/dal";
import { getToken } from "@/lib/session";
import { EMPTY_DOC } from "@/lib/tiptap";

export const metadata = { title: "اكتب" };

async function Loader({ searchParams }) {
  await requireVerified();
  const { id } = await searchParams;

  let initial = { id: null, title: "", content: EMPTY_DOC, cover: null, tags: [], status: "draft" };
  if (id) {
    try {
      const { data } = await fetchApi(`/me/posts/${encodeURIComponent(id)}`, { token: await getToken() });
      initial = {
        id: data.id,
        title: data.title,
        content: data.content,
        cover: data.cover_path,
        tags: data.tags.map((t) => t.name),
        status: data.status,
      };
    } catch (e) {
      if (e instanceof ApiError && e.status === 403) redirect("/403");
      notFound();
    }
  }
  return <WriteForm initial={initial} />;
}

export default function WritePage({ searchParams }) {
  return (
    <Suspense fallback={<Skeleton className="h-96 w-full" />}>
      <Loader searchParams={searchParams} />
    </Suspense>
  );
}
