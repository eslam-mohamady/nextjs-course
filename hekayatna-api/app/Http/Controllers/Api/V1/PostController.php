<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorePostRequest;
use App\Http\Resources\PostResource;
use App\Models\Post;
use App\Services\NextRevalidator;
use App\Services\PostService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;

class PostController extends Controller
{
    public function index(Request $request)
    {
        $posts = Post::published()
            ->with('author', 'tags')
            ->withCount('likes', 'comments')
            ->when($request->tag, fn ($q, $tag) => $q->whereHas('tags', fn ($t) => $t->where('slug', $tag)))
            ->when($request->author, fn ($q, $u) => $q->whereHas('author', fn ($a) => $a->where('username', $u)))
            ->orderByDesc('published_at')->orderByDesc('id')
            ->cursorPaginate(12);

        return PostResource::collection($posts);
    }

    public function show(Request $request, string $slug)
    {
        $post = Post::published()
            ->with('author', 'tags')
            ->withCount('likes', 'comments')
            ->where('slug', $slug)
            ->firstOrFail();

        return new PostResource($post);
    }

    /** مسودات الكاتب ومقالاته كلها */
    public function mine(Request $request)
    {
        $posts = Post::where('user_id', $request->user()->id)
            ->with('author', 'tags')->latest('updated_at')->limit(50)->get();

        return PostResource::collection($posts);
    }

    /** مقال الكاتب نفسه للتعديل (حتى لو مسودة) ومعاه المحتوى */
    public function edit(Request $request, Post $post)
    {
        Gate::authorize('update', $post);
        $post->load('author', 'tags');
        return new PostResource($post);
    }

    /** عدّاد المشاهدات: بعيد عن الكاش، وبيتخنق بالـ throttle */
    public function view(Request $request, string $slug)
    {
        $data=$request->validate(['session_id'=>'required|uuid']);
        $post=Post::published()->where('slug',$slug)->firstOrFail();
        $inserted=\Illuminate\Support\Facades\DB::table('post_views')->insertOrIgnore([
          'post_id'=>$post->id,'session_hash'=>hash('sha256',$data['session_id']),
          'day'=>now()->toDateString(),'created_at'=>now(),'updated_at'=>now(),
        ]);
        if($inserted)$post->increment('views');
        return response()->noContent();
    }

    public function store(StorePostRequest $request, PostService $service, NextRevalidator $next)
    {
        $post = $service->create($request->user(), $request->validated());
        if ($post->status === 'published') $next->post($post);

        return (new PostResource($post))->response()->setStatusCode(201);
    }

    public function update(StorePostRequest $request, Post $post, PostService $service, NextRevalidator $next)
    {
        Gate::authorize('update', $post);
        $post = $service->update($post, $request->validated());
        if ($post->status === 'published') $next->post($post);

        return new PostResource($post);
    }

    public function destroy(Post $post)
    {
        Gate::authorize('delete', $post);
        $post->delete();

        return response()->noContent();
    }
}
