<?php

namespace Tests\Feature;

use App\Models\Post;
use App\Models\User;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Tests\TestCase;

class AccountApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_register_generates_unique_username_and_sends_verification(): void
    {
        Notification::fake();
        User::factory()->create(['username' => 'sara']);

        $res = $this->postJson('/api/v1/register', ['name' => 'Sara', 'email' => 's@example.com', 'password' => 'password123'])
            ->assertCreated();

        $this->assertNotSame('sara', $res->json('user.username'));
        $this->assertStringStartsWith('sara_', $res->json('user.username'));
        Notification::assertSentTo(User::where('email', 's@example.com')->first(), VerifyEmail::class);
    }

    public function test_signed_link_verifies_email_and_tampering_fails(): void
    {
        $user = User::factory()->unverified()->create();
        $url = URL::temporarySignedRoute('verification.verify', now()->addHour(), ['id' => $user->id, 'hash' => sha1($user->email)]);

        $this->get($url . 'x')->assertForbidden();
        $this->assertFalse($user->fresh()->hasVerifiedEmail());

        $this->get($url)->assertRedirect();
        $this->assertTrue($user->fresh()->hasVerifiedEmail());
    }

    public function test_login_is_limited_to_5_per_email_and_ip(): void
    {
        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/v1/login', ['email' => 'x@example.com', 'password' => 'wrongpass'])->assertUnprocessable();
        }
        $this->postJson('/api/v1/login', ['email' => 'x@example.com', 'password' => 'wrongpass'])->assertStatus(429);
        // إيميل تاني مش متأثر
        $this->postJson('/api/v1/login', ['email' => 'y@example.com', 'password' => 'wrongpass'])->assertUnprocessable();
    }

    public function test_login_error_does_not_reveal_if_email_exists(): void
    {
        User::factory()->create(['email' => 'real@example.com']);

        $a = $this->postJson('/api/v1/login', ['email' => 'real@example.com', 'password' => 'wrongpass1'])->json();
        $b = $this->postJson('/api/v1/login', ['email' => 'ghost@example.com', 'password' => 'wrongpass1'])->json();

        $this->assertSame($a, $b);
    }

    public function test_logout_deletes_the_token(): void
    {
        $user = User::factory()->create(['password' => 'password123']);
        $token = $this->postJson('/api/v1/login', ['email' => $user->email, 'password' => 'password123'])->json('token');

        $this->withToken($token)->postJson('/api/v1/logout')->assertNoContent();
        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_token_expires_in_seven_days(): void
    {
        $user = User::factory()->create(['password' => 'password123']);
        $this->postJson('/api/v1/login', ['email' => $user->email, 'password' => 'password123']);

        $exp = $user->tokens()->first()->expires_at;
        $this->assertTrue($exp->between(now()->addDays(7)->subMinute(), now()->addDays(7)->addMinute()));
    }

    public function test_user_cannot_edit_another_users_profile(): void
    {
        $me = User::factory()->create();
        $other = User::factory()->create();

        $this->actingAs($me, 'sanctum')
            ->putJson("/api/v1/users/{$other->id}", ['name' => 'مخترق', 'username' => 'hacked'])
            ->assertForbidden();
        $this->assertNotSame('مخترق', $other->fresh()->name);
    }

    public function test_profile_update_checks_username_unique_and_stores_avatar(): void
    {
        Storage::fake('public');
        $me = User::factory()->create();
        $taken = User::factory()->create(['username' => 'taken']);

        $this->actingAs($me, 'sanctum')->putJson("/api/v1/users/{$me->id}", ['name' => 'اسم', 'username' => 'taken'])
            ->assertUnprocessable()->assertJsonValidationErrors('username');

        $this->actingAs($me, 'sanctum')->put("/api/v1/users/{$me->id}", [
            'name' => 'اسم جديد', 'username' => 'fresh_one', 'bio' => 'نبذة',
            'avatar' => UploadedFile::fake()->image('a.png', 100, 100),
        ], ['Accept' => 'application/json'])->assertOk()->assertJsonPath('data.username', 'fresh_one');
        $this->assertNotNull($me->fresh()->avatar);
    }

    public function test_follow_unfollow_and_self_follow_is_422(): void
    {
        $me = User::factory()->create();
        $author = User::factory()->create();

        $this->actingAs($me, 'sanctum')->postJson("/api/v1/users/{$me->id}/follow")->assertUnprocessable();
        $this->actingAs($me, 'sanctum')->postJson("/api/v1/users/{$author->id}/follow")
            ->assertOk()->assertJson(['following' => true, 'followers_count' => 1]);
        // مرتين = نفس النتيجة (idempotent)
        $this->actingAs($me, 'sanctum')->postJson("/api/v1/users/{$author->id}/follow")->assertJson(['followers_count' => 1]);
        $this->actingAs($me, 'sanctum')->deleteJson("/api/v1/users/{$author->id}/follow")
            ->assertJson(['following' => false, 'followers_count' => 0]);
    }

    public function test_following_feed_only_has_followed_authors_newest_first(): void
    {
        $me = User::factory()->create();
        $a = User::factory()->create();
        $b = User::factory()->create();
        $me->following()->attach($a);
        $old = Post::factory()->create(['user_id' => $a->id, 'published_at' => now()->subDays(2)]);
        $new = Post::factory()->create(['user_id' => $a->id, 'published_at' => now()->subDay()]);
        Post::factory()->create(['user_id' => $b->id]);

        $ids = $this->actingAs($me, 'sanctum')->getJson('/api/v1/feed/following')->assertOk()->json('data.*.id');

        $this->assertSame([$new->id, $old->id], $ids);
    }

    public function test_password_change_and_account_delete_need_password(): void
    {
        $me = User::factory()->create(['password' => 'password123']);

        $this->actingAs($me, 'sanctum')->putJson('/api/v1/me/password', ['current_password' => 'wrong', 'password' => 'newpassword1', 'password_confirmation' => 'newpassword1'])
            ->assertUnprocessable();
        $this->actingAs($me, 'sanctum')->deleteJson('/api/v1/me', ['password' => 'wrong'])->assertUnprocessable();
        $this->actingAs($me, 'sanctum')->deleteJson('/api/v1/me', ['password' => 'password123'])->assertNoContent();
        $this->assertModelMissing($me);
    }

    public function test_public_profile_shows_counts(): void
    {
        $u = User::factory()->create(['username' => 'writer1']);
        Post::factory()->count(2)->create(['user_id' => $u->id]);
        $u->followers()->attach(User::factory()->count(3)->create());

        $this->getJson('/api/v1/users/writer1')->assertOk()
            ->assertJsonPath('data.posts_count', 2)->assertJsonPath('data.followers_count', 3);
        $this->getJson('/api/v1/users/nobody')->assertNotFound();
    }
}
