<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\TagResource;
use App\Models\Tag;
use Illuminate\Http\Request;

class TagController extends Controller
{
    // ?q= للاقتراحات (autocomplete). الـ % و _ بيتهربوا عشان مايتفسروش wildcard
    public function index(Request $request)
    {
        $q = trim((string) $request->query('q', ''));
        $tags = Tag::withCount('posts')
            ->when($q !== '', fn ($b) => $b->whereRaw("name like ? escape '!'", [str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $q) . '%']))
            ->orderByDesc('posts_count')
            ->limit($q !== '' ? 8 : 100)
            ->get();

        return TagResource::collection($tags);
    }

    public function show(string $slug)
    {
        return new TagResource(Tag::withCount('posts')->where('slug', $slug)->firstOrFail());
    }
}
