<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class ProductController extends Controller
{
    private function rules(?int $id = null): array
    {
        return [
            'category_id' => 'required|exists:categories,id',
            'name' => 'required|string|min:3|max:120',
            'description' => 'required|string',
            'price_cents' => 'required|integer|min:1',
            'stock' => 'required|integer|min:0',
            'is_active' => 'required|boolean',
            'image' => 'nullable|file|mimetypes:image/jpeg,image/png,image/webp|max:2048',
        ];
    }

    public function index(Request $request)
    {
        $query = Product::with('category')->orderByDesc('id');
        if ($request->filled('q')) {
            $query->where('name', 'like', '%' . $request->q . '%');
        }

        return ProductResource::collection($query->paginate(10)->withQueryString());
    }

    public function show(int $id)
    {
        return new ProductResource(Product::with('category')->findOrFail($id));
    }

    public function store(Request $request)
    {
        $data = $request->validate($this->rules());
        $data['slug'] = Str::slug(Str::ascii($data['name'])) . '-' . Str::lower(Str::random(5));
        $data['image_path'] = $this->storeImage($request);
        unset($data['image']);

        return new ProductResource(Product::create($data)->load('category'));
    }

    public function update(Request $request, int $id)
    {
        $product = Product::findOrFail($id);
        $data = $request->validate($this->rules($id));
        if ($path = $this->storeImage($request)) {
            $data['image_path'] = $path;
        }
        unset($data['image']);
        $product->update($data);

        return new ProductResource($product->load('category'));
    }

    public function toggle(int $id)
    {
        $product = Product::findOrFail($id);
        $product->update(['is_active' => ! $product->is_active]);

        return new ProductResource($product->load('category'));
    }

    public function destroy(int $id)
    {
        Product::findOrFail($id)->delete();

        return response()->noContent();
    }

    private function storeImage(Request $request): ?string
    {
        if (! $request->hasFile('image')) {
            return null;
        }

        return 'storage/' . $request->file('image')->store('products', 'public');
    }
}
