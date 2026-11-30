<?php

namespace App\Http\Controllers\Api\V1;

use App\Events\CommentCreated;
use App\Http\Controllers\Controller;
use App\Http\Resources\CommentResource;
use App\Models\Comment;
use App\Models\Post;
use App\Services\Notifier;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

class CommentController extends Controller
{
    /** التعليقات الرئيسية فقط، ومعاها عدد الردود */
    public function index(string $slug)
    {
        $post = Post::published()->where('slug', $slug)->firstOrFail();
        $comments = $post->comments()->whereNull('parent_id')
            ->with('author')->withCount('replies')->latest('id')->cursorPaginate(10);

        return CommentResource::collection($comments);
    }

    public function replies(Comment $comment)
    {
        return CommentResource::collection(
            $comment->replies()->with('author')->oldest('id')->cursorPaginate(20)
        );
    }

    public function store(Request $request, Post $post, Notifier $notifier)
    {
        abort_unless($post->status === 'published' && $post->published_at <= now(), 404);

        $data = $request->validate([
            'body' => ['required', 'string', 'min:1', 'max:1000'],
            // الرد لازم يكون على تعليق رئيسي في نفس المقال: مستويين بالظبط
            'parent_id' => ['nullable', 'integer', Rule::exists('comments', 'id')
                ->where('post_id', $post->id)->whereNull('parent_id')],
        ]);

        $comment = $post->comments()->create([
            'user_id' => $request->user()->id,
            'body' => $data['body'],
            'parent_id' => $data['parent_id'] ?? null,
        ])->load('author');

        CommentCreated::dispatch($comment);

        $link = ['post' => ['slug' => $post->slug, 'title' => $post->title], 'excerpt' => mb_substr($comment->body, 0, 80)];
        if ($comment->parent_id) {
            $notifier->send(Comment::find($comment->parent_id)->author, $request->user(), 'reply', $link);
        }
        $notifier->send($post->author, $request->user(), 'comment', $link);

        return (new CommentResource($comment))->response()->setStatusCode(201);
    }

    public function destroy(Comment $comment)
    {
        Gate::authorize('delete', $comment);
        $comment->delete();

        return response()->noContent();
    }
}
