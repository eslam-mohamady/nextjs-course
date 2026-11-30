import { getComments } from "@/lib/comments";
import { getUser, toPublicUser } from "@/lib/dal";
import CommentsSection from "./CommentsSection";
export default async function Comments({ post }) {
 const [comments, user] = await Promise.all([getComments(post.slug, post.id), getUser()]);
 return <CommentsSection initial={comments} postId={post.id} slug={post.slug} user={user ? toPublicUser(user) : null} authorId={post.author.id} />;
}
