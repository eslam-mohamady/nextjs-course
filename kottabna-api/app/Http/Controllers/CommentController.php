<?php

namespace App\Http\Controllers;

use App\Models\Post;
use Illuminate\Http\Request;

class CommentController extends Controller
{
    public function index(string $slug)
    {
        $post = Post::where('slug', $slug)->firstOrFail();

        return $post->comments()->latest()->get();
    }

    public function store(Request $request, string $slug)
    {
        $post = Post::where('slug', $slug)->firstOrFail();
        $data = $request->validate([
            'body' => 'required|string|max:1000',
        ]);

        return response()->json($post->comments()->create($data), 201);
    }
}
