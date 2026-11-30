<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\AuthorController;
use App\Http\Controllers\Api\V1\PostController;
use App\Http\Controllers\Api\V1\FollowController;
use App\Http\Controllers\Api\V1\TagController;
use App\Http\Controllers\Api\V1\UploadController;
use App\Http\Controllers\Api\V1\UserController;
use App\Http\Controllers\Api\V1\VerifyEmailController;
use App\Http\Controllers\Api\V1\CommentController;
use App\Http\Controllers\Api\V1\LikeController;
use App\Http\Controllers\Api\V1\NotificationController;
use Illuminate\Support\Facades\Broadcast;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {
    Route::get('/plans', [\App\Http\Controllers\Api\V1\PaymentController::class,'plans']);
    Route::post('/paymob/webhook', [\App\Http\Controllers\Api\V1\PaymentController::class,'webhook']);
    Route::get('/search', \App\Http\Controllers\Api\V1\SearchController::class)->middleware('throttle:60,1');
    Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:10,1');
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');

    Route::get('/posts', [PostController::class, 'index'])->name('posts.index');
    Route::get('/posts/{slug}', [PostController::class, 'show'])->name('posts.show');
    Route::get('/email/verify/{id}/{hash}', [VerifyEmailController::class, 'verify'])
        ->middleware('signed')->name('verification.verify');
    Route::get('/users/{username}', [UserController::class, 'show']);
    Route::get('/users/{username}/followers', [UserController::class, 'followers']);
    Route::get('/users/{username}/following', [UserController::class, 'following']);
    Route::get('/authors/popular', [AuthorController::class, 'popular']);
    Route::get('/posts/{slug}/comments', [CommentController::class, 'index']);
    Route::get('/comments/{comment}/replies', [CommentController::class, 'replies']);
    Route::get('/tags', [TagController::class, 'index']);
    Route::get('/tags/{slug}', [TagController::class, 'show']);
    Route::post('/posts/{slug}/view', [PostController::class, 'view'])->middleware('throttle:20,1');

    Route::middleware('auth:sanctum')->group(function () {
        // تفويض القنوات الخاصة بالتوكن (Next بيبعت Bearer من الـ cookie)
        Broadcast::routes(['middleware' => ['auth:sanctum']]);
        Route::post('/posts/{post}/comments', [CommentController::class, 'store'])->middleware('throttle:10,1');
        Route::delete('/comments/{comment}', [CommentController::class, 'destroy']);
        Route::get('/posts/{post}/like', [LikeController::class, 'show']);
        Route::post('/posts/{post}/like', [LikeController::class, 'store'])->middleware('throttle:60,1');
        Route::delete('/posts/{post}/like', [LikeController::class, 'destroy'])->middleware('throttle:60,1');
        Route::get('/notifications', [NotificationController::class, 'index']);
        Route::get('/notifications/unread-count', [NotificationController::class, 'unreadCount']);
        Route::post('/notifications/read/{id?}', [NotificationController::class, 'read']);
        Route::post('/checkout', [\App\Http\Controllers\Api\V1\PaymentController::class,'checkout'])->middleware('throttle:5,1');
        Route::get('/subscriptions/{subscription}', [\App\Http\Controllers\Api\V1\PaymentController::class,'status']);
        Route::get('/me/stats', \App\Http\Controllers\Api\V1\StatsController::class);
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
        Route::put('/me/password', [AuthController::class, 'updatePassword']);
        Route::delete('/me', [AuthController::class, 'destroy']);
        Route::post('/email/resend', [VerifyEmailController::class, 'resend'])->middleware('throttle:3,1');
        Route::put('/users/{user}', [UserController::class, 'update']);
        Route::get('/feed/following', [UserController::class, 'feed']);
        Route::get('/users/{user}/follow', [FollowController::class, 'show']);
        Route::middleware('throttle:30,1')->group(function () {
            Route::post('/users/{user}/follow', [FollowController::class, 'store']);
            Route::delete('/users/{user}/follow', [FollowController::class, 'destroy']);
        });
        Route::get('/me/posts', [PostController::class, 'mine']);
        Route::get('/me/posts/{post}', [PostController::class, 'edit'])->name('posts.edit');
        Route::post('/uploads', [UploadController::class, 'store'])->middleware('throttle:20,1');
        Route::post('/posts', [PostController::class, 'store']);
        Route::put('/posts/{post}', [PostController::class, 'update']);
        Route::delete('/posts/{post}', [PostController::class, 'destroy']);
    });
});

require base_path('routes/channels.php');
