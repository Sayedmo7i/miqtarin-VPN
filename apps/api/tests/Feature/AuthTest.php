<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\PersonalAccessToken;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_register_creates_account_and_returns_user_without_secrets(): void
    {
        $response = $this->postJson('/api/register', [
            'username' => 'customer1',
            'password' => 'secret-pass',
            'password_confirmation' => 'secret-pass',
        ]);

        $response->assertCreated()
            ->assertJsonPath('user.username', 'customer1')
            ->assertJsonMissing(['password'])
            ->assertJsonMissingPath('token');

        $this->assertDatabaseHas('users', [
            'username' => 'customer1',
        ]);

        $user = User::query()->where('username', 'customer1')->first();
        $this->assertNotNull($user);
        $this->assertTrue(Hash::check('secret-pass', $user->password));
    }

    public function test_register_validation_errors_for_invalid_input(): void
    {
        User::factory()->create(['username' => 'taken']);

        $response = $this->postJson('/api/register', [
            'username' => 'taken',
            'password' => 'short',
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['username', 'password']);
    }

    public function test_login_returns_token_and_user_on_happy_path(): void
    {
        User::factory()->create([
            'username' => 'loginuser',
            'password' => Hash::make('correct-password'),
        ]);

        $response = $this->postJson('/api/login', [
            'username' => 'loginuser',
            'password' => 'correct-password',
        ]);

        $response->assertOk()
            ->assertJsonPath('user.username', 'loginuser')
            ->assertJsonStructure(['token'])
            ->assertJsonMissing(['password']);

        $accessToken = PersonalAccessToken::findToken($response->json('token'));
        $this->assertNotNull($accessToken);
        $this->assertSame(['customer'], $accessToken->abilities);
    }

    public function test_login_rejects_bad_credentials(): void
    {
        User::factory()->create([
            'username' => 'loginuser',
            'password' => Hash::make('correct-password'),
        ]);

        $response = $this->postJson('/api/login', [
            'username' => 'loginuser',
            'password' => 'wrong-password',
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['username']);

        $response = $this->postJson('/api/login', [
            'username' => 'nobody',
            'password' => 'any-password',
        ]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors(['username']);
    }

    public function test_me_requires_sanctum_token(): void
    {
        $this->getJson('/api/me')->assertUnauthorized();
    }

    public function test_me_returns_authenticated_account_with_bearer_token(): void
    {
        $user = User::factory()->create(['username' => 'meuser']);
        $token = $user->createToken('api')->plainTextToken;

        $response = $this->withToken($token)->getJson('/api/me');

        $response->assertOk()
            ->assertJsonPath('user.username', 'meuser')
            ->assertJsonMissing(['password', 'token']);
    }

    public function test_logout_revokes_current_token(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        $this->withToken($token)->postJson('/api/logout')->assertOk();

        $this->assertDatabaseCount('personal_access_tokens', 0);

        $this->app['auth']->forgetGuards();

        $this->withToken($token)->getJson('/api/me')->assertUnauthorized();
    }
}
