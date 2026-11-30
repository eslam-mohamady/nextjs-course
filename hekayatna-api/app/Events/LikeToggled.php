<?php

namespace App\Events;

use Illuminate\Broadcasting\Channel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;

class LikeToggled implements ShouldBroadcast
{
    use Dispatchable;

    public function __construct(public int $postId, public int $likesCount) {}

    public function broadcastOn(): array
    {
        return [new Channel('post.' . $this->postId)];
    }

    public function broadcastWith(): array
    {
        return ['post_id' => $this->postId, 'likes_count' => $this->likesCount];
    }
}
