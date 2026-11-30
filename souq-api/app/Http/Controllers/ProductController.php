<?php

namespace App\Http\Controllers;

use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Http\Request;

class ProductController extends Controller
{
    public function index(Request $request)
    {
        $query = Product::with('category')->where('is_active', true);

        if ($request->filled('category')) {
            $query->whereHas('category', fn ($q) => $q->where('slug', $request->category));
        }
        if ($request->filled('min_price')) {
            $query->where('price_cents', '>=', (int) $request->min_price);
        }
        if ($request->filled('max_price')) {
            $query->where('price_cents', '<=', (int) $request->max_price);
        }
        if ($request->filled('ids')) {
            $query->whereIn('id', array_map('intval', explode(',', $request->ids)));
        }
        $term = null;
        if ($request->filled('q')) {
            $term = '%' . str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $request->q) . '%';
            $query->where(fn ($w) => $w
                ->whereRaw("name LIKE ? ESCAPE '!'", [$term])
                ->orWhereRaw("description LIKE ? ESCAPE '!'", [$term]));
        }

        match ($request->sort) {
            'price_asc' => $query->orderBy('price_cents'),
            'price_desc' => $query->orderByDesc('price_cents'),
            default => $request->filled('q')
                ? $query->orderByRaw("CASE WHEN name LIKE ? ESCAPE '!' THEN 0 ELSE 1 END", [$term])->orderByDesc('id')
                : $query->orderByDesc('id'),
        };

        return ProductResource::collection($query->paginate(12)->withQueryString());
    }

    public function show(string $slug)
    {
        $product = Product::with('category')
            ->where('is_active', true)
            ->where('slug', $slug)
            ->firstOrFail();

        return new ProductResource($product);
    }
}
