<?php

namespace Tests\Feature;

use App\Events\CommentCreated;
use App\Events\LikeToggled;
use App\Events\NotificationCreated;
use App\Events\NotificationsRead;
use App\Models\Comment;
use App\Models\Post;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Event;
use Tests\TestCase;

class LiveApiTest extends TestCase
{
    use RefreshDatabase;

    private function makePost(): Post
    {
        return Post::factory()->create();
    }

    public function test_empty_comment_and_reply_to_reply_are_422(): void
    {
        $post = $this->makePost();
        $u = User::factory()->create();
        $other = $this->makePost();
        Event::fake();
        $url = "/api/v1/posts/{$post->id}/comments";

        $this->actingAs($u, 'sanctum')->postJson($url, ['body' => ''])->assertUnprocessable();
        $this->actingAs($u, 'sanctum')->postJson($url, ['body' => '   '])->assertUnprocessable();

        $c1 = $this->actingAs($u, 'sanctum')->postJson($url, ['body' => 'تعليق'])->assertCreated()->json('data.id');
        $c2 = $this->actingAs($u, 'sanctum')->postJson($url, ['body' => 'رد', 'parent_id' => $c1])->assertCreated()->json('data.id');
        $this->actingAs($u, 'sanctum')->postJson($url, ['body' => 'رد على رد', 'parent_id' => $c2])
            ->assertUnprocessable()->assertJsonValidationErrors('parent_id');

        $this->actingAs($u, 'sanctum')->postJson("/api/v1/posts/{$other->id}/comments", ['body' => 'x', 'parent_id' => $c1])
            ->assertUnprocessable();
    }

    public function test_comment_created_is_broadcast_on_public_post_channel(): void
    {
        $post = $this->makePost();
        Event::fake([CommentCreated::class]);
        $this->actingAs(User::factory()->create(), 'sanctum')
            ->postJson("/api/v1/posts/{$post->id}/comments", ['body' => 'مقال حلو'])->assertCreated();

        Event::assertDispatched(CommentCreated::class, function ($e) use ($post) {
            return $e->broadcastOn()[0]->name === "post.{$post->id}"
                && ! array_key_exists('email', json_decode(json_encode($e->broadcastWith()), true)['comment']['author']);
        });
    }

    public function test_comments_list_has_top_level_with_reply_counts_and_replies_endpoint(): void
    {
        $post = $this->makePost();
        $parent = Comment::factory()->create(['post_id' => $post->id]);
        Comment::factory()->count(2)->create(['post_id' => $post->id, 'parent_id' => $parent->id]);

        $res = $this->getJson("/api/v1/posts/{$post->slug}/comments")->assertOk();
        $res->assertJsonCount(1, 'data')->assertJsonPath('data.0.replies_count', 2);
        $this->getJson("/api/v1/comments/{$parent->id}/replies")->assertJsonCount(2, 'data');
    }

    public function test_only_comment_author_or_post_author_can_delete(): void
    {
        $post = $this->makePost();
        $c = Comment::factory()->create(['post_id' => $post->id]);
        $stranger = User::factory()->create();

        $this->actingAs($stranger, 'sanctum')->deleteJson("/api/v1/comments/{$c->id}")->assertForbidden();
        $this->actingAs($post->author, 'sanctum')->deleteJson("/api/v1/comments/{$c->id}")->assertNoContent();
    }

    public function test_like_is_unique_returns_count_and_broadcasts(): void
    {
        Event::fake([LikeToggled::class]);
        $post = $this->makePost();
        $u = User::factory()->create();

        $this->actingAs($u, 'sanctum')->postJson("/api/v1/posts/{$post->id}/like")->assertJsonPath('likes_count', 1);
        $this->actingAs($u, 'sanctum')->postJson("/api/v1/posts/{$post->id}/like")->assertJsonPath('likes_count', 1);
        $this->actingAs($u, 'sanctum')->deleteJson("/api/v1/posts/{$post->id}/like")->assertJsonPath('likes_count', 0);
        Event::assertDispatched(LikeToggled::class, 3);
        $this->app['auth']->forgetGuards();
        $this->postJson("/api/v1/posts/{$post->id}/like")->assertUnauthorized();
    }

    public function test_comment_notifies_post_author_not_self_and_broadcasts_privately(): void
    {
        Event::fake([NotificationCreated::class, CommentCreated::class]);
        $post = $this->makePost();
        $reader = User::factory()->create();

        $this->actingAs($reader, 'sanctum')->postJson("/api/v1/posts/{$post->id}/comments", ['body' => 'شكرًا'])->assertCreated();
        $this->assertSame(1, $post->author->unreadNotifications()->count());
        Event::assertDispatched(NotificationCreated::class, fn ($e) => $e->broadcastOn()[0]->name === "private-user.{$post->author->id}");

        $this->actingAs($post->author, 'sanctum')->postJson("/api/v1/posts/{$post->id}/comments", ['body' => 'ولا يهمك'])->assertCreated();
        $this->assertSame(1, $post->author->unreadNotifications()->count()); // مفيش إشعار لنفسه
        $this->assertSame(0, $reader->unreadNotifications()->count()); // تعليق الكاتب مش رد على حد
    }

    public function test_follow_notifies_and_mark_read_syncs_count(): void
    {
        Event::fake([NotificationCreated::class, NotificationsRead::class]);
        $author = User::factory()->create();
        $fan = User::factory()->create();

        $this->actingAs($fan, 'sanctum')->postJson("/api/v1/users/{$author->id}/follow")->assertOk();
        $this->actingAs($fan, 'sanctum')->postJson("/api/v1/users/{$author->id}/follow")->assertOk(); // مرة تانية: مفيش إشعار تاني
        $this->assertSame(1, $author->unreadNotifications()->count());

        $this->actingAs($author, 'sanctum')->getJson('/api/v1/notifications')->assertJsonPath('unread_count', 1)->assertJsonPath('data.0.kind', 'follow');
        $this->actingAs($author, 'sanctum')->postJson('/api/v1/notifications/read')->assertJsonPath('unread_count', 0);
        Event::assertDispatched(NotificationsRead::class, fn ($e) => $e->unreadCount === 0 && $e->userId === $author->id);
    }

    public function test_private_channel_rejects_other_users(): void
    {
        // الـ driver الافتراضي في الاختبارات null، فنبدّل لـ reverb ونسجّل القنوات عليه
        config(['broadcasting.default' => 'reverb']);
        app(\Illuminate\Broadcasting\BroadcastManager::class)->purge('reverb');
        require base_path('routes/channels.php');
        $me = User::factory()->create();
        $other = User::factory()->create();
        $body = fn ($id) => ['socket_id' => '1234.5678', 'channel_name' => "private-user.{$id}"];

        $this->actingAs($me, 'sanctum')->postJson('/api/v1/broadcasting/auth', $body($other->id))->assertForbidden();
        $this->actingAs($me, 'sanctum')->postJson('/api/v1/broadcasting/auth', $body($me->id))->assertOk()->assertJsonStructure(['auth']);
        $this->app['auth']->forgetGuards();
        $this->postJson('/api/v1/broadcasting/auth', $body($me->id))->assertUnauthorized();
    }
}
