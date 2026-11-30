<?php

namespace App\Services;

use App\Models\Post;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/** بينادي Next عشان يمسح الكاش للمقال والخلاصة والكاتب والـ tags. لو فشل، المقال يفضل منشور والكاش يتجدد بوقته. */
class NextRevalidator
{
    public function post(Post $post): void
    {
        $post->loadMissing('author', 'tags');
        $tags = ['feed', "post-{$post->slug}", "user-{$post->author->username}", 'tags'];
        foreach ($post->tags as $t) $tags[] = "tag-{$t->slug}";

        try {
            Http::timeout(3)
                ->withHeaders(['X-Revalidate-Secret' => config('services.next.secret')])
                ->post(config('services.next.url') . '/api/revalidate', ['tags' => $tags])
                ->throw();
        } catch (\Throwable $e) {
            Log::warning('revalidate failed: ' . $e->getMessage());
        }
    }
}
