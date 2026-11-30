<?php

namespace Database\Seeders;

use App\Models\Comment;
use App\Models\Like;
use App\Models\Post;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        \App\Models\Plan::firstOrCreate(['name'=>'عضوية حكاياتنا'],['price_cents'=>9900,'days'=>30]);
        $tags = collect(['برمجة', 'تصميم', 'سفر', 'كتب', 'حياة', 'تقنية', 'ثقافة', 'أفلام'])
            ->map(fn ($n, $i) => Tag::create(['name' => $n, 'slug' => 'tag-' . ($i + 1)]));

        $demo = User::factory()->create([
            'name' => 'إسلام', 'username' => 'eslam', 'email' => 'eslam@example.com', 'password' => 'password123',
        ]);
        $authors = User::factory(19)->create()->push($demo);

        $posts = collect();
        for ($i = 0; $i < 200; $i++) {
            $post = Post::factory()->create(['user_id' => $authors->random()->id]);
            $post->tags()->attach($tags->random(random_int(1, 3))->pluck('id'));
            $posts->push($post);
        }

        // 1000 تعليق، ثلثهم ردود على تعليقات موجودة
        $comments = collect();
        for ($i = 0; $i < 1000; $i++) {
            $post = $posts->random();
            $parent = $comments->isNotEmpty() && $i % 3 === 0
                ? $comments->where('post_id', $post->id)->whereNull('parent_id')->first()
                : null;
            $comments->push(Comment::factory()->create([
                'post_id' => $post->id,
                'user_id' => $authors->random()->id,
                'parent_id' => $parent?->id,
            ]));
        }

        $pairs = [];
        foreach ($authors as $a) {
            foreach ($authors->random(5) as $b) {
                if ($a->id !== $b->id) {
                    $pairs[$a->id . '-' . $b->id] = ['follower_id' => $a->id, 'following_id' => $b->id, 'created_at' => now(), 'updated_at' => now()];
                }
            }
        }
        DB::table('follows')->insert(array_values($pairs));

        $likes = [];
        foreach ($posts as $p) {
            foreach ($authors->random(random_int(0, 8)) as $u) {
                $likes[$u->id . '-' . $p->id] = ['user_id' => $u->id, 'post_id' => $p->id, 'created_at' => now(), 'updated_at' => now()];
            }
        }
        DB::table('likes')->insert(array_values($likes));
    }
}
