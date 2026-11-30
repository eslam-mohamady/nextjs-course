<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

use App\Http\Controllers\CategoryController;
use App\Http\Controllers\ProductController;

Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{slug}', [ProductController::class, 'show']);

use App\Http\Controllers\AuthController;
use App\Http\Controllers\OrderController;

Route::post('/register', [AuthController::class, 'register'])->middleware('throttle:register');
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:login');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::get('/orders', [OrderController::class, 'index']);
    Route::get('/orders/{id}', [OrderController::class, 'show']);
    Route::post('/orders', [OrderController::class, 'store']);
});

use App\Http\Controllers\Admin;
use App\Http\Middleware\EnsureAdmin;

Route::middleware(['auth:sanctum', EnsureAdmin::class])->prefix('admin')->group(function () {
    Route::get('/stats/summary', [Admin\StatsController::class, 'summary']);
    Route::get('/stats/low-stock', [Admin\StatsController::class, 'lowStock']);
    Route::get('/stats/revenue', [Admin\StatsController::class, 'revenue']);
    Route::get('/products', [Admin\ProductController::class, 'index']);
    Route::post('/products', [Admin\ProductController::class, 'store']);
    Route::get('/products/{id}', [Admin\ProductController::class, 'show']);
    Route::post('/products/{id}', [Admin\ProductController::class, 'update']);
    Route::patch('/products/{id}/toggle', [Admin\ProductController::class, 'toggle']);
    Route::delete('/products/{id}', [Admin\ProductController::class, 'destroy']);
    Route::get('/orders', [Admin\OrderController::class, 'index']);
    Route::get('/orders/export', [Admin\OrderController::class, 'export']);
    Route::get('/orders/{id}', [Admin\OrderController::class, 'show']);
    Route::patch('/orders/{id}/status', [Admin\OrderController::class, 'updateStatus']);
});
