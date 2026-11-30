<?php

namespace App\Http\Controllers\Api\V1;

use App\Events\NotificationsRead;
use App\Http\Controllers\Controller;
use App\Services\Notifier;
use Illuminate\Http\Request;

class NotificationController extends Controller
{
    public function index(Request $request, Notifier $notifier)
    {
        $page = $request->user()->notifications()->latest()->cursorPaginate(10);

        return [
            'data' => collect($page->items())->map(fn ($n) => $notifier->shape($n)),
            'next' => $page->nextCursor()?->encode(),
            'unread_count' => $request->user()->unreadNotifications()->count(),
        ];
    }

    public function unreadCount(Request $request)
    {
        return ['unread_count' => $request->user()->unreadNotifications()->count()];
    }

    /** بدون id: كلها. وبيبث العدد الجديد عشان كل التبويبات تتزامن */
    public function read(Request $request, ?string $id = null)
    {
        $q = $request->user()->unreadNotifications();
        if ($id) $q->where('id', $id);
        $q->update(['read_at' => now()]);

        $count = $request->user()->unreadNotifications()->count();
        NotificationsRead::dispatch($request->user()->id, $count);

        return ['unread_count' => $count];
    }
}
