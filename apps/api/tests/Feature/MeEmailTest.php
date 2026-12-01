<?php

namespace Tests\Feature;

use App\Models\User;
use Tests\TestCase;

class MeEmailTest extends TestCase
{
    public function test_update_email_requires_authentication(): void
    {
        $this->patchJson('/api/me/email', ['email' => 'user@example.com'])
            ->assertUnauthorized();
    }

    public function test_update_email_sets_valid_address(): void
    {
        $user = User::factory()->create(['email' => null]);
        $token = $user->createToken('api')->plainTextToken;

        $response = $this->withToken($token)->patchJson('/api/me/email', [
            'email' => 'customer@example.com',
        ]);

        $response->assertOk()
            ->assertJsonPath('user.email', 'customer@example.com');

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'email' => 'customer@example.com',
        ]);
    }

    public function test_update_email_rejects_invalid_and_duplicate_addresses(): void
    {
        User::factory()->create(['email' => 'taken@example.com']);
        $user = User::factory()->create(['email' => 'mine@example.com']);
        $token = $user->createToken('api')->plainTextToken;

        $this->withToken($token)->patchJson('/api/me/email', [
            'email' => 'not-an-email',
        ])->assertUnprocessable()->assertJsonValidationErrors(['email']);

        $this->withToken($token)->patchJson('/api/me/email', [
            'email' => 'taken@example.com',
        ])->assertUnprocessable()->assertJsonValidationErrors(['email']);
    }
}
