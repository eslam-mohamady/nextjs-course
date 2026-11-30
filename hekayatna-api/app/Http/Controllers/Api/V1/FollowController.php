<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\Notifier;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;

class FollowController extends Controller
{
    public function store(Request $request, User $user, Notifier $notifier)
    {
        if ($request->user()->id === $user->id) {
            throw ValidationException::withMessages(['user' => 'مينفعش تتابع نفسك']);
        }
        $changes = $request->user()->following()->syncWithoutDetaching([$user->id]);
        if ($changes['attached']) $notifier->send($user, $request->user(), 'follow');

        return $this->state($request, $user);
    }

    public function destroy(Request $request, User $user)
    {
        $request->user()->following()->detach($user->id);

        return $this->state($request, $user);
    }

    /** هل المستخدم الحالي بيتابع الكاتب ده؟ */
    public function show(Request $request, User $user)
    {
        return $this->state($request, $user);
    }

    private function state(Request $request, User $user)
    {
        return [
            'following' => $request->user()->following()->where('users.id', $user->id)->exists(),
            'followers_count' => $user->followers()->count(),
        ];
    }
}
