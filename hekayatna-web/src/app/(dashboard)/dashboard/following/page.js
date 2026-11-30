import FollowingFeed from "@/components/FollowingFeed";
import { fetchApi } from "@/lib/api";
import { requireUser } from "@/lib/dal";
import { getToken } from "@/lib/session";

export const metadata = { title: "بتتابعهم" };

export default async function Page() {
  await requireUser();
  const json = await fetchApi("/feed/following", { token: await getToken() });
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold">من بتتابعهم</h1>
      <FollowingFeed initialPosts={json.data} initialCursor={json.meta?.next_cursor ?? null} />
    </>
  );
}
