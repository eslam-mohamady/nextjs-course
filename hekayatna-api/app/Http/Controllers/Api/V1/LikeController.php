<?php

namespace App\Http\Controllers\Api\V1;

use App\Events\LikeToggled;
use App\Http\Controllers\Controller;
use App\Models\Post;
use Illuminate\Http\Request;

class LikeController extends Controller
{
    public function show(Request $request, Post $post)
    {
        return ['liked' => $post->likes()->where('user_id', $request->user()->id)->exists(), 'likes_count' => $post->likes()->count()];
    }

    // الـ unique على (user_id, post_id) بيمنع التكرار حتى لو الطلب اتبعت مرتين
    public function store(Request $request, Post $post)
    {
        abort_unless($post->status === 'published', 404);
        $post->likes()->firstOrCreate(['user_id' => $request->user()->id]);

        return $this->state($post, true);
    }

    public function destroy(Request $request, Post $post)
    {
        $post->likes()->where('user_id', $request->user()->id)->delete();

        return $this->state($post, false);
    }

    private function state(Post $post, bool $liked)
    {
        $count = $post->likes()->count();
        LikeToggled::dispatch($post->id, $count);

        return ['liked' => $liked, 'likes_count' => $count];
    }
}
