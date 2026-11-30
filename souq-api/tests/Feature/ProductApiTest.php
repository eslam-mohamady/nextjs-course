<?php

namespace Tests\Feature;

use App\Models\Category;
use App\Models\Product;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class ProductApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_lists_products_with_pagination(): void
    {
        Product::factory()->count(15)->create();

        $this->getJson('/api/products')
            ->assertOk()
            ->assertJsonCount(12, 'data')
            ->assertJsonPath('meta.total', 15);
    }

    public function test_filters_by_category(): void
    {
        $books = Category::factory()->create(['name' => 'كتب', 'slug' => 'books']);
        Product::factory()->count(3)->create(['category_id' => $books->id]);
        Product::factory()->count(2)->create();

        $this->getJson('/api/products?category=books')
            ->assertOk()
            ->assertJsonCount(3, 'data');
    }

    public function test_hides_inactive_products(): void
    {
        $p = Product::factory()->create(['is_active' => false]);

        $this->getJson('/api/products')->assertJsonCount(0, 'data');
        $this->getJson('/api/products/' . $p->slug)->assertNotFound();
    }

    public function test_unknown_slug_returns_404(): void
    {
        $this->getJson('/api/products/nope')->assertNotFound();
    }

    public function test_search_matches_name_and_description_name_first(): void
    {
        Product::factory()->create(['name' => 'سماعة بلوتوث', 'description' => 'صوت نقي']);
        Product::factory()->create(['name' => 'شنطة', 'description' => 'فيها جيب للسماعة']);
        Product::factory()->create(['name' => 'كتاب', 'description' => 'برمجة']);

        $names = collect($this->getJson('/api/products?q=سماعة')->assertOk()->json('data'))->pluck('name');

        $this->assertSame(['سماعة بلوتوث', 'شنطة'], $names->all());
    }

    public function test_search_escapes_like_wildcards(): void
    {
        Product::factory()->create(['name' => 'خصم 50% كامل']);
        Product::factory()->create(['name' => 'منتج عادي']);

        $this->getJson('/api/products?q=%25')->assertOk()->assertJsonCount(1, 'data');
    }

    public function test_price_range_and_sort(): void
    {
        Product::factory()->create(['price_cents' => 1000]);
        Product::factory()->create(['price_cents' => 5000]);
        Product::factory()->create(['price_cents' => 9000]);

        $prices = $this->getJson('/api/products?min_price=2000&max_price=9500&sort=price_desc')
            ->assertOk()->json('data.*.price_cents');

        $this->assertSame([9000, 5000], $prices);
    }

    public function test_login_is_rate_limited(): void
    {
        for ($i = 0; $i < 10; $i++) {
            $this->postJson('/api/login', ['email' => 'x@x.com', 'password' => 'wrongpass']);
        }
        $this->postJson('/api/login', ['email' => 'x@x.com', 'password' => 'wrongpass'])->assertStatus(429);
    }
}
