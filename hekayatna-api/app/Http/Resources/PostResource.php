<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class PostResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        // المحتوى بيتخبّى عن غير المشتركين في المقالات المدفوعة (الـ Resource هو آخر خط دفاع)
        $locked = $this->is_premium && ! $request->user('sanctum')?->can('readPremium', $this->resource);

        return [
            'id' => $this->id,
            'title' => $this->title,
            'slug' => $this->slug,
            'excerpt' => $this->excerpt,
            'cover_path' => $this->cover_path,
            'status' => $this->status,
            'is_premium' => $this->is_premium,
            'locked' => $locked,
            'published_at' => $this->published_at,
            'reading_minutes' => $this->reading_minutes,
            'author' => new UserResource($this->whenLoaded('author')),
            'tags' => TagResource::collection($this->whenLoaded('tags')),
            'likes_count' => $this->whenCounted('likes'),
            'comments_count' => $this->whenCounted('comments'),
            'views' => $this->views,
            'content' => $this->when($request->routeIs('posts.show', 'posts.edit') && ! $locked, $this->content_json),
        ];
    }
}
