<?php

namespace App\Console\Commands;

use App\Models\Post;
use App\Services\NextRevalidator;
use Illuminate\Console\Command;

class PublishScheduledPosts extends Command
{
    protected $signature = 'posts:publish-scheduled';
    protected $description = 'ينشر المقالات المجدولة اللي حان وقتها';

    public function handle(NextRevalidator $next): int
    {
        $due = Post::where('status', 'scheduled')->where('published_at', '<=', now())->get();

        foreach ($due as $post) {
            $post->update(['status' => 'published']);
            $next->post($post);
        }
        $this->info("published {$due->count()}");

        return self::SUCCESS;
    }
}
