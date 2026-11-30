<?php

use Illuminate\Http\Request;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CommentController;
use App\Models\Post;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/posts', fn (Request $request) => Post::when($request->query('search'), fn ($q, $term) => $q->where('title', 'like', "%{$term}%"))
    ->orderByDesc('published_at')
    ->get());

Route::get('/posts/{slug}', fn (string $slug) => Post::where('slug', $slug)->firstOrFail());

Route::get('/posts/{slug}/comments', [CommentController::class, 'index']);
Route::post('/posts/{slug}/comments', [CommentController::class, 'store']);

Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', fn (Request $request) => $request->user());
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/admin/stats', function (Request $request) {
        Gate::authorize('admin');

        return ['users' => \App\Models\User::count(), 'posts' => Post::count()];
    });
});
