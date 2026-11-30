<?php

namespace App\Services;

use App\Models\Post;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Support\Str;

class PostService
{
    public function create(User $author, array $data): Post
    {
        $post = Post::create([
            'user_id' => $author->id,
            'title' => $data['title'],
            'excerpt' => $data['excerpt'] ?? $this->excerpt($data['content']),
            'cover_path' => $data['cover_path'] ?? null,
            'content_json' => $data['content'],
            'status' => $data['status'],
            'is_premium' => $data['is_premium'] ?? false,
            'published_at' => $this->publishedAt($data),
            'reading_minutes' => $this->readingMinutes($data['content']),
        ]);
        $post->tags()->sync($this->tagIds($data['tags'] ?? []));

        return $post->load('author', 'tags');
    }

    public function update(Post $post, array $data): Post
    {
        $post->update([
            'title' => $data['title'],
            'excerpt' => $data['excerpt'] ?? $this->excerpt($data['content']),
            'cover_path' => $data['cover_path'] ?? null,
            'content_json' => $data['content'],
            'status' => $data['status'],
            'is_premium' => $data['is_premium'] ?? $post->is_premium,
            'published_at' => $this->publishedAtOnUpdate($post, $data),
            'reading_minutes' => $this->readingMinutes($data['content']),
        ]);
        $post->tags()->sync($this->tagIds($data['tags'] ?? []));

        return $post->load('author', 'tags');
    }

    /** firstOrCreate لكل tag بالـ slug، وبعدين sync */
    private function tagIds(array $names): array
    {
        return collect($names)->map(function ($name) {
            return Tag::firstOrCreate(['slug' => Post::slugify($name)], ['name' => $name])->id;
        })->unique()->values()->all();
    }

    private function plainText(array $doc): string
    {
        $text = '';
        array_walk_recursive($doc, function ($v, $k) use (&$text) {
            if ($k === 'text') $text .= ' ' . $v;
        });
        return trim(preg_replace('/\s+/u', ' ', $text));
    }

    private function excerpt(array $doc): ?string
    {
        $t = $this->plainText($doc);
        return $t === '' ? null : Str::limit($t, 160);
    }

    private function publishedAtOnUpdate(Post $post, array $data)
    {
        // مسودة بتتحول لنشر أو جدولة: نضبط الوقت. مقال منشور بالفعل بيحتفظ بوقته.
        if ($post->status === 'published' && $data['status'] === 'published') return $post->published_at;
        return $this->publishedAt($data);
    }

    private function publishedAt(array $data)
    {
        return match ($data['status']) {
            'published' => now(),
            'scheduled' => $data['publish_at'],
            default => null,
        };
    }

    /** 200 كلمة في الدقيقة تقريبًا */
    private function readingMinutes(array $doc): int
    {
        $text = '';
        array_walk_recursive($doc, function ($v, $k) use (&$text) {
            if ($k === 'text') $text .= ' ' . $v;
        });
        return max(1, (int) ceil(str_word_count($text, 0, 'ءآأؤإئابةتثجحخدذرزسشصضطظعغفقكلمنهوىي') / 200));
    }
}
