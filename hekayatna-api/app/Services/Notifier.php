<?php

namespace App\Services;

use App\Events\NotificationCreated;
use App\Models\User;
use App\Notifications\ActivityNotification;

class Notifier
{
    /** بيسجّل الإشعار في الداتابيز وبعدين يبثه على القناة الخاصة بالمستخدم */
    public function send(User $to, User $actor, string $kind, array $extra = []): void
    {
        if ($to->id === $actor->id) return; // مفيش إشعار لنفسك

        $to->notify(new ActivityNotification([
            'kind' => $kind, // comment | reply | follow
            'actor' => ['name' => $actor->name, 'username' => $actor->username],
            ...$extra,
        ]));

        $row = $to->notifications()->latest()->first();
        NotificationCreated::dispatch($to->id, $this->shape($row), $to->unreadNotifications()->count());
    }

    public function shape($n): array
    {
        return ['id' => $n->id, 'read' => $n->read_at !== null, 'created_at' => $n->created_at->toISOString(), ...$n->data];
    }
}
