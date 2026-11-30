<?php

namespace Tests\Feature;

use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PostApiTest extends TestCase
{
    use RefreshDatabase;

    private function doc(): array
    {
        return ['type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => 'مرحبا بالعالم']]]]];
    }

    public function test_feed_uses_cursor_pagination_and_hides_drafts(): void
    {
        Post::factory()->count(15)->create();
        Post::factory()->draft()->create();

        $res = $this->getJson('/api/v1/posts')->assertOk()->assertJsonCount(12, 'data');
        $this->assertNotNull($res->json('meta.next_cursor'));

        $this->getJson($res->json('links.next'))->assertOk()->assertJsonCount(3, 'data');
    }

    public function test_slug_is_unique_for_same_title(): void
    {
        $a = Post::factory()->create(['title' => 'عنوان واحد', 'slug' => null]);
        $b = Post::factory()->create(['title' => 'عنوان واحد', 'slug' => null]);

        $this->assertNotSame($a->slug, $b->slug);
        $this->assertSame($a->slug . '-2', $b->slug);
    }

    public function test_author_creates_post_and_only_author_can_edit(): void
    {
        $author = User::factory()->create();
        $other = User::factory()->create();
        $payload = ['title' => 'مقال جديد', 'content' => $this->doc(), 'status' => 'published'];

        $id = $this->actingAs($author, 'sanctum')->postJson('/api/v1/posts', $payload)
            ->assertCreated()->json('data.id');

        $this->actingAs($other, 'sanctum')->putJson("/api/v1/posts/{$id}", $payload)->assertForbidden();
        $this->actingAs($author, 'sanctum')->putJson("/api/v1/posts/{$id}", $payload)->assertOk();
    }

    public function test_guest_cannot_create(): void
    {
        $this->postJson('/api/v1/posts', [])->assertUnauthorized();
    }

    public function test_premium_content_is_locked_for_non_subscribers(): void
    {
        $post = Post::factory()->create(['is_premium' => true]);

        $this->getJson("/api/v1/posts/{$post->slug}")->assertOk()
            ->assertJsonPath('data.locked', true)
            ->assertJsonMissingPath('data.content');

        $this->actingAs($post->author, 'sanctum')->getJson("/api/v1/posts/{$post->slug}")
            ->assertJsonPath('data.locked', false)->assertJsonPath('data.content.type', 'doc');
    }

    public function test_popular_authors_ordered_by_followers(): void
    {
        $a = User::factory()->create();
        $b = User::factory()->create();
        Post::factory()->create(['user_id' => $a->id]);
        Post::factory()->create(['user_id' => $b->id]);
        $b->followers()->attach(User::factory()->count(2)->create());

        $this->getJson('/api/v1/authors/popular')->assertOk()
            ->assertJsonPath('data.0.id', $b->id)
            ->assertJsonPath('data.0.followers_count', 2);
    }
}
