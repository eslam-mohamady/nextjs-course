<?php

namespace Tests\Feature;

use App\Models\Product;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Str;
use Tests\TestCase;

class OrderApiTest extends TestCase
{
    use RefreshDatabase;

    private function payload(Product $product, int $qty = 2, ?string $key = null): array
    {
        return [
            'name' => 'إسلام',
            'phone' => '01000000000',
            'city' => 'القاهرة',
            'address' => 'شارع التحرير 1',
            'idempotency_key' => $key ?? (string) Str::uuid(),
            'items' => [['product_id' => $product->id, 'qty' => $qty]],
        ];
    }

    public function test_creates_order_and_decrements_stock(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create(['stock' => 5, 'price_cents' => 10000]);

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/orders', $this->payload($product))
            ->assertCreated()
            ->assertJsonPath('total_cents', 20000);

        $this->assertSame(3, $product->fresh()->stock);
    }

    public function test_rejects_when_stock_is_not_enough(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create(['stock' => 1]);

        $this->actingAs($user, 'sanctum')
            ->postJson('/api/orders', $this->payload($product, 3))
            ->assertStatus(422)
            ->assertJsonPath('message', 'الكمية غير كافية');

        $this->assertSame(1, $product->fresh()->stock);
    }

    public function test_same_idempotency_key_does_not_duplicate(): void
    {
        $user = User::factory()->create();
        $product = Product::factory()->create(['stock' => 10]);
        $key = (string) Str::uuid();

        $first = $this->actingAs($user, 'sanctum')
            ->postJson('/api/orders', $this->payload($product, 2, $key))
            ->assertCreated();
        $second = $this->actingAs($user, 'sanctum')
            ->postJson('/api/orders', $this->payload($product, 2, $key))
            ->assertOk();

        $this->assertSame($first->json('id'), $second->json('id'));
        $this->assertSame(8, $product->fresh()->stock);
    }

    public function test_user_cannot_see_another_users_order(): void
    {
        $owner = User::factory()->create();
        $other = User::factory()->create();
        $product = Product::factory()->create(['stock' => 5]);

        $id = $this->actingAs($owner, 'sanctum')
            ->postJson('/api/orders', $this->payload($product))
            ->json('id');

        $this->actingAs($other, 'sanctum')->getJson("/api/orders/$id")->assertNotFound();
        $this->actingAs($owner, 'sanctum')->getJson("/api/orders/$id")->assertOk();
    }
}
