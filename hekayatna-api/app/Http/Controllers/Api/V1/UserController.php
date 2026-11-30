<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateProfileRequest;
use App\Http\Resources\PostResource;
use App\Http\Resources\UserResource;
use App\Models\Post;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;

class UserController extends Controller
{
    /** بروفايل عام: بيانات عامة بس، من غير أي حالة خاصة بالزائر */
    public function show(string $username)
    {
        $user = User::where('username', $username)
            ->withCount(['followers', 'following', 'posts' => fn ($q) => $q->published()])
            ->firstOrFail();

        return new UserResource($user);
    }

    public function update(UpdateProfileRequest $request, User $user)
    {
        Gate::authorize('update', $user);

        $data = $request->safe()->only(['name', 'username', 'bio']);
        if ($request->hasFile('avatar')) {
            $path = $request->file('avatar')->store('avatars', 'public');
            $data['avatar'] = url(Storage::url($path));
        }
        $user->update($data);

        return new UserResource($user);
    }

    public function followers(string $username)
    {
        $user = User::where('username', $username)->firstOrFail();

        return UserResource::collection($user->followers()->orderByDesc('follows.id')->paginate(10));
    }

    public function following(string $username)
    {
        $user = User::where('username', $username)->firstOrFail();

        return UserResource::collection($user->following()->orderByDesc('follows.id')->paginate(10));
    }

    /** خلاصة اللي بتتابعهم، مرتبة بالأحدث، cursor pagination */
    public function feed(Request $request)
    {
        $posts = Post::published()
            ->whereIn('user_id', $request->user()->following()->select('users.id'))
            ->with('author', 'tags')->withCount('likes', 'comments')
            ->orderByDesc('published_at')->orderByDesc('id')
            ->cursorPaginate(10);

        return PostResource::collection($posts);
    }
}
