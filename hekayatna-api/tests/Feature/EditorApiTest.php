<?php

namespace Tests\Feature;

use App\Models\Post;
use App\Models\Tag;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class EditorApiTest extends TestCase
{
    use RefreshDatabase;

    private function doc(string $text = 'حكاية قصيرة عن الصبر'): array
    {
        return ['type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [['type' => 'text', 'text' => $text]]]]];
    }

    private function payload(array $extra = []): array
    {
        return array_merge(['title' => 'عنوان المقال', 'content' => $this->doc(), 'status' => 'draft'], $extra);
    }

    public function test_draft_gets_slug_excerpt_and_reading_time_and_stays_hidden(): void
    {
        $u = User::factory()->create();
        $res = $this->actingAs($u, 'sanctum')->postJson('/api/v1/posts', $this->payload())->assertCreated();

        $this->assertSame('عنوان-المقال', $res->json('data.slug'));
        $this->assertSame(1, $res->json('data.reading_minutes'));
        $this->assertSame('حكاية قصيرة عن الصبر', Post::first()->excerpt);
        $this->getJson('/api/v1/posts/' . $res->json('data.slug'))->assertNotFound();
    }

    public function test_script_node_is_rejected(): void
    {
        $bad = ['type' => 'doc', 'content' => [['type' => 'script', 'content' => [['type' => 'text', 'text' => 'alert(1)']]]]];
        $this->actingAs(User::factory()->create(), 'sanctum')
            ->postJson('/api/v1/posts', $this->payload(['content' => $bad]))
            ->assertUnprocessable()->assertJsonValidationErrors('content');
    }

    public function test_javascript_link_is_rejected(): void
    {
        $bad = ['type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [
            ['type' => 'text', 'text' => 'اضغط', 'marks' => [['type' => 'link', 'attrs' => ['href' => 'javascript:alert(1)']]]],
        ]]]];
        $this->actingAs(User::factory()->create(), 'sanctum')
            ->postJson('/api/v1/posts', $this->payload(['content' => $bad]))
            ->assertUnprocessable();
    }

    public function test_oversized_content_is_rejected(): void
    {
        $this->actingAs(User::factory()->create(), 'sanctum')
            ->postJson('/api/v1/posts', $this->payload(['content' => $this->doc(str_repeat('ا', 210_000))]))
            ->assertUnprocessable();
    }

    public function test_tags_are_cleaned_created_once_and_limited_to_five(): void
    {
        $u = User::factory()->create();
        $this->actingAs($u, 'sanctum')->postJson('/api/v1/posts', $this->payload(['tags' => ['  PHP ', 'php!', 'لارافيل']]))->assertCreated();
        $this->assertSame(['php', 'لارافيل'], Tag::orderBy('id')->pluck('name')->all());

        $this->actingAs($u, 'sanctum')->postJson('/api/v1/posts', $this->payload(['tags' => ['a1', 'b2', 'c3', 'd4', 'e5', 'f6']]))
            ->assertUnprocessable()->assertJsonValidationErrors('tags');
    }

    public function test_tag_autocomplete_escapes_wildcards(): void
    {
        Tag::create(['name' => 'برمجة', 'slug' => 'برمجة']);
        Tag::create(['name' => 'برنامج', 'slug' => 'برنامج']);
        $this->getJson('/api/v1/tags?q=' . urlencode('برم'))->assertJsonCount(1, 'data');
        $this->getJson('/api/v1/tags?q=%25')->assertJsonCount(0, 'data');
    }

    public function test_other_user_cannot_open_or_edit_my_draft(): void
    {
        $owner = User::factory()->create();
        $post = Post::factory()->draft()->create(['user_id' => $owner->id]);
        $other = User::factory()->create();

        $this->actingAs($other, 'sanctum')->getJson("/api/v1/me/posts/{$post->id}")->assertForbidden();
        $this->actingAs($owner, 'sanctum')->getJson("/api/v1/me/posts/{$post->id}")->assertOk()->assertJsonPath('data.content.type', 'doc');
    }

    public function test_upload_accepts_image_rejects_big_and_non_image(): void
    {
        Storage::fake('public');
        $u = User::factory()->create();

        $this->actingAs($u, 'sanctum')->postJson('/api/v1/uploads', ['file' => UploadedFile::fake()->image('a.png', 300, 200)])
            ->assertCreated()->assertJsonStructure(['url']);
        $this->actingAs($u, 'sanctum')->postJson('/api/v1/uploads', ['file' => UploadedFile::fake()->image('big.png')->size(3000)])
            ->assertUnprocessable();
        $this->actingAs($u, 'sanctum')->postJson('/api/v1/uploads', ['file' => UploadedFile::fake()->create('x.pdf', 10, 'application/pdf')])
            ->assertUnprocessable();
        $this->app['auth']->forgetGuards();
        $this->postJson('/api/v1/uploads', [])->assertUnauthorized();
    }

    public function test_scheduled_post_is_published_by_the_command_and_revalidates_next(): void
    {
        Http::fake();
        Carbon::setTestNow('2026-12-01 10:00:00');
        $u = User::factory()->create();
        $this->actingAs($u, 'sanctum')->postJson('/api/v1/posts', $this->payload([
            'status' => 'scheduled', 'publish_at' => '2026-12-01 10:30:00', 'tags' => ['سفر'],
        ]))->assertCreated();
        $slug = Post::first()->slug;

        $this->artisan('posts:publish-scheduled')->expectsOutput('published 0');
        $this->getJson("/api/v1/posts/{$slug}")->assertNotFound();

        Carbon::setTestNow('2026-12-01 10:31:00');
        $this->artisan('posts:publish-scheduled')->expectsOutput('published 1');
        $this->getJson("/api/v1/posts/{$slug}")->assertOk();

        Http::assertSent(fn ($r) => str_ends_with($r->url(), '/api/revalidate')
            && in_array("post-{$slug}", $r['tags']) && in_array('tag-سفر', $r['tags']));
        Carbon::setTestNow();
    }

    public function test_publishing_directly_calls_revalidate_and_view_counter_works(): void
    {
        Http::fake();
        $u = User::factory()->create();
        $slug = $this->actingAs($u, 'sanctum')->postJson('/api/v1/posts', $this->payload(['status' => 'published']))
            ->assertCreated()->json('data.slug');
        Http::assertSentCount(1);

        $this->postJson("/api/v1/posts/{$slug}/view", ["session_id" => (string) \Illuminate\Support\Str::uuid()])->assertNoContent();
        $this->postJson("/api/v1/posts/{$slug}/view", ["session_id" => (string) \Illuminate\Support\Str::uuid()])->assertNoContent();
        $this->assertSame(2, Post::first()->views);
    }

    public function test_spaces_inside_content_text_are_not_trimmed(): void
    {
        $doc = ['type' => 'doc', 'content' => [['type' => 'paragraph', 'content' => [
            ['type' => 'text', 'text' => 'قبل '],
            ['type' => 'text', 'text' => 'غامق', 'marks' => [['type' => 'bold']]],
        ]]]];
        $this->actingAs(User::factory()->create(), 'sanctum')
            ->postJson('/api/v1/posts', $this->payload(['content' => $doc]))->assertCreated();

        $this->assertSame('قبل ', Post::first()->content_json['content'][0]['content'][0]['text']);
    }
}
