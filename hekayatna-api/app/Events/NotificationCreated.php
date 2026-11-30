<?php

namespace App\Events;

use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;

/** قناة خاصة user.{id}: بتحتاج تفويض في routes/channels.php */
class NotificationCreated implements ShouldBroadcast
{
    use Dispatchable;

    public function __construct(public int $userId, public array $notification, public int $unreadCount) {}

    public function broadcastOn(): array
    {
        return [new PrivateChannel('user.' . $this->userId)];
    }

    public function broadcastWith(): array
    {
        return ['notification' => $this->notification, 'unread_count' => $this->unreadCount];
    }
}
