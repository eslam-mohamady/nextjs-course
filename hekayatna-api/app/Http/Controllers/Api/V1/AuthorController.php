<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\UserResource;
use App\Models\User;

class AuthorController extends Controller
{
    /** أشهر الكتّاب: الأكتر متابعين، ولازم يكون عندهم مقال منشور */
    public function popular()
    {
        $authors = User::query()
            ->whereHas('posts', fn ($q) => $q->published())
            ->withCount('followers', 'posts')
            ->orderByDesc('followers_count')->orderBy('id')
            ->limit(6)->get();

        return UserResource::collection($authors);
    }
}
