<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Str;

#[Fillable(['user_id', 'title', 'slug', 'excerpt', 'content_json', 'cover_path', 'status', 'is_premium', 'published_at', 'reading_minutes'])]
class Post extends Model
{
    use HasFactory;

    protected function casts(): array
    {
        return [
            'content_json' => 'array',
            'is_premium' => 'boolean',
            'published_at' => 'datetime',
        ];
    }

    protected static function booted(): void
    {
        static::creating(function (Post $post) {
            $post->slug = static::uniqueSlug($post->slug ?: $post->title);
        });
    }

    /** slug من العنوان، ولو موجود بنزوّد رقم في الآخر */
    public static function uniqueSlug(string $source): string
    {
        $base = static::slugify($source) ?: 'post';
        $slug = $base;
        $i = 2;
        while (static::where('slug', $slug)->exists()) {
            $slug = "{$base}-{$i}";
            $i++;
        }
        return $slug;
    }

    /** slug بيحافظ على الحروف العربية. (Str::slug بيحوّلها لحروف لاتينية) */
    public static function slugify(string $text): string
    {
        $t = mb_strtolower(trim($text));
        $t = preg_replace('/[^\p{L}\p{N}]+/u', '-', $t);

        return mb_substr(trim($t, '-'), 0, 80);
    }

    public function scopePublished(Builder $q): Builder
    {
        return $q->where('status', 'published')->where('published_at', '<=', now());
    }

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function tags(): BelongsToMany
    {
        return $this->belongsToMany(Tag::class);
    }

    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class);
    }

    public function likes(): HasMany
    {
        return $this->hasMany(Like::class);
    }
}
