<?php

namespace App\Events;

use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;

/** بيزامن العداد بين كل التبويبات والأجهزة المفتوحة لنفس المستخدم */
class NotificationsRead implements ShouldBroadcast
{
    use Dispatchable;

    public function __construct(public int $userId, public int $unreadCount) {}

    public function broadcastOn(): array
    {
        return [new PrivateChannel('user.' . $this->userId)];
    }

    public function broadcastWith(): array
    {
        return ['unread_count' => $this->unreadCount];
    }
}
