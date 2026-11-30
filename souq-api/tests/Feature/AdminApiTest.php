<?php

namespace Tests\Feature;

use App\Mail\NewOrderMail;
use App\Models\Category;
use App\Models\Order;
use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Tests\TestCase;

class AdminApiTest extends TestCase
{
    use RefreshDatabase;

    private function admin(): User
    {
        return User::factory()->create(['role' => 'admin']);
    }

    public function test_normal_user_gets_403_on_admin_routes(): void
    {
        $user = User::factory()->create();

        foreach (['/stats/summary', '/products', '/orders', '/orders/export'] as $path) {
            $this->actingAs($user, 'sanctum')->getJson("/api/admin$path")->assertForbidden();
        }
    }

    public function test_guest_gets_401_on_admin_routes(): void
    {
        $this->getJson('/api/admin/products')->assertUnauthorized();
    }

    public function test_admin_creates_product_with_image(): void
    {
        Storage::fake('public');
        $category = Category::factory()->create();

        $res = $this->actingAs($this->admin(), 'sanctum')->post('/api/admin/products', [
            'category_id' => $category->id,
            'name' => 'منتج جديد',
            'description' => 'وصف المنتج',
            'price_cents' => 15000,
            'stock' => 4,
            'is_active' => true,
            'image' => UploadedFile::fake()->image('p.png'),
        ], ['Accept' => 'application/json'])->assertCreated();

        $this->assertStringContainsString('/storage/products/', $res->json('data.image_url'));
    }

    public function test_rejects_non_image_upload(): void
    {
        $category = Category::factory()->create();

        $this->actingAs($this->admin(), 'sanctum')->post('/api/admin/products', [
            'category_id' => $category->id, 'name' => 'منتج', 'description' => 'وصف',
            'price_cents' => 100, 'stock' => 1, 'is_active' => true,
            'image' => UploadedFile::fake()->create('x.pdf', 10, 'application/pdf'),
        ], ['Accept' => 'application/json'])->assertStatus(422);
    }

    public function test_deleted_product_is_hidden_but_orders_keep_it(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create(['stock' => 5]);
        $this->actingAs($user, 'sanctum')->postJson('/api/orders', [
            'name' => 'ا', 'phone' => '01000000000', 'city' => 'م', 'address' => 'عنوان طويل',
            'idempotency_key' => (string) Str::uuid(),
            'items' => [['product_id' => $product->id, 'qty' => 1]],
        ])->assertCreated();

        $this->actingAs($this->admin(), 'sanctum')->deleteJson("/api/admin/products/{$product->id}")->assertNoContent();

        $this->getJson('/api/products/' . $product->slug)->assertNotFound();
        $this->assertDatabaseHas('order_items', ['product_id' => $product->id]);
    }

    public function test_status_flow_and_stock_restore_on_cancel(): void
    {
        $order = Order::create([
            'user_id' => User::factory()->create()->id, 'name' => 'ا', 'phone' => '0', 'city' => 'م',
            'address' => 'ع', 'total_cents' => 100, 'idempotency_key' => (string) Str::uuid(),
        ]);
        $product = Product::factory()->create(['stock' => 1]);
        $order->items()->create(['product_id' => $product->id, 'name' => 'x', 'price_cents' => 100, 'qty' => 2]);
        $admin = $this->admin();

        $this->actingAs($admin, 'sanctum')->patchJson("/api/admin/orders/{$order->id}/status", ['status' => 'delivered'])
            ->assertStatus(422);
        $this->actingAs($admin, 'sanctum')->patchJson("/api/admin/orders/{$order->id}/status", ['status' => 'canceled'])
            ->assertOk();

        $this->assertSame(3, $product->fresh()->stock);
        $this->assertDatabaseHas('order_events', ['order_id' => $order->id, 'to_status' => 'canceled']);
    }

    public function test_new_order_sends_mail(): void
    {
        Mail::fake();
        $product = Product::factory()->create(['stock' => 5]);

        $this->actingAs(User::factory()->create(), 'sanctum')->postJson('/api/orders', [
            'name' => 'ا', 'phone' => '01000000000', 'city' => 'م', 'address' => 'عنوان طويل',
            'idempotency_key' => (string) Str::uuid(),
            'items' => [['product_id' => $product->id, 'qty' => 1]],
        ])->assertCreated();

        Mail::assertQueued(NewOrderMail::class);
    }
}
