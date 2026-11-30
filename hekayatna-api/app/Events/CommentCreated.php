<?php

namespace App\Events;

use App\Http\Resources\CommentResource;
use App\Models\Comment;
use Illuminate\Broadcasting\Channel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

/** قناة عامة post.{id}: الداتا العامة بس (مفيش إيميل ولا حاجة خاصة) */
class CommentCreated implements ShouldBroadcast
{
    use Dispatchable, SerializesModels;

    public function __construct(public Comment $comment) {}

    public function broadcastOn(): array
    {
        return [new Channel('post.' . $this->comment->post_id)];
    }

    public function broadcastWith(): array
    {
        $this->comment->loadMissing('author');

        return ['comment' => (new CommentResource($this->comment))->resolve()];
    }
}
