import { fetchApi } from "@/lib/api";
import { getToken } from "@/lib/session";
import LikeButton from "./LikeButton";
export default async function LiveLike({ postId, count }) {
 const token = await getToken();
 const state = token ? await fetchApi(`/posts/${postId}/like`, { token }) : { liked: false, likes_count: count };
 return <LikeButton postId={postId} initial={state} />;
}
