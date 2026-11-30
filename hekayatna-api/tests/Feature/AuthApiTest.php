<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_register_returns_token_and_user(): void
    {
        $this->postJson('/api/v1/register', [
            'name' => 'سارة', 'username' => 'sara_k', 'email' => 'sara@example.com', 'password' => 'password123',
        ])->assertCreated()->assertJsonStructure(['token', 'user' => ['id', 'username']]);
    }

    public function test_username_must_be_unique(): void
    {
        User::factory()->create(['username' => 'sara_k']);

        $this->postJson('/api/v1/register', [
            'name' => 'سارة', 'username' => 'sara_k', 'email' => 'new@example.com', 'password' => 'password123',
        ])->assertUnprocessable()->assertJsonValidationErrors('username');
    }

    public function test_login_and_me(): void
    {
        $user = User::factory()->create(['email' => 'a@example.com', 'password' => 'password123']);

        $token = $this->postJson('/api/v1/login', ['email' => 'a@example.com', 'password' => 'password123'])
            ->assertOk()->json('token');

        $this->withToken($token)->getJson('/api/v1/me')->assertOk()->assertJsonPath('data.id', $user->id);
    }

    public function test_wrong_password_is_422(): void
    {
        User::factory()->create(['email' => 'a@example.com']);

        $this->postJson('/api/v1/login', ['email' => 'a@example.com', 'password' => 'nope-nope'])
            ->assertUnprocessable();
    }
}
