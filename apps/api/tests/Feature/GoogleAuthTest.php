<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\PersonalAccessToken;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\User as SocialiteUser;
use Tests\TestCase;

class GoogleAuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_google_redirect_returns_authorization_url(): void
    {
        Socialite::fake('google');

        $response = $this->getJson('/api/auth/google/redirect');

        $response->assertOk()
            ->assertJsonStructure(['url'])
            ->assertJsonPath('url', 'https://socialite.fake/google/authorize');
    }

    public function test_google_callback_creates_account_and_returns_token(): void
    {
        Socialite::fake('google', SocialiteUser::fake([
            'id' => 'google-new-1',
            'email' => 'new.customer@gmail.com',
            'nickname' => 'newcustomer',
        ]));

        $response = $this->getJson('/api/auth/google/callback');

        $response->assertOk()
            ->assertJsonStructure(['token', 'user' => ['id', 'username', 'created_at']])
            ->assertJsonMissing(['password']);

        $this->assertDatabaseHas('users', [
            'email' => 'new.customer@gmail.com',
            'google_id' => 'google-new-1',
        ]);

        $this->assertDatabaseCount('users', 1);

        $user = User::query()->where('google_id', 'google-new-1')->first();
        $this->assertNotNull($user);
        $this->assertSame('new_customer', $user->username);
        $this->assertNull($user->password);
    }

    public function test_google_callback_links_existing_account_by_email_without_duplicate(): void
    {
        $existing = User::factory()->create([
            'username' => 'existinguser',
            'email' => 'existing@example.com',
            'google_id' => null,
        ]);

        Socialite::fake('google', SocialiteUser::fake([
            'id' => 'google-link-99',
            'email' => 'existing@example.com',
        ]));

        $response = $this->getJson('/api/auth/google/callback');

        $response->assertOk()
            ->assertJsonPath('user.id', $existing->id)
            ->assertJsonPath('user.username', 'existinguser');

        $this->assertDatabaseCount('users', 1);

        $existing->refresh();
        $this->assertSame('google-link-99', $existing->google_id);
        $this->assertNotNull($existing->email_verified_at);
    }

    public function test_google_callback_logs_in_when_google_id_already_linked(): void
    {
        $user = User::factory()->create([
            'username' => 'linkeduser',
            'email' => 'linked@example.com',
            'google_id' => 'google-known-7',
        ]);

        Socialite::fake('google', SocialiteUser::fake([
            'id' => 'google-known-7',
            'email' => 'linked@example.com',
        ]));

        $response = $this->getJson('/api/auth/google/callback');

        $response->assertOk()
            ->assertJsonPath('user.id', $user->id)
            ->assertJsonStructure(['token']);

        $this->assertDatabaseCount('users', 1);
    }

    public function test_google_redirect_accepts_allowlisted_redirect_uri(): void
    {
        Socialite::fake('google');

        $response = $this->getJson('/api/auth/google/redirect?redirect_uri='.urlencode('https://vpn.muqtaren.com/auth/google/callback'));

        $response->assertOk()
            ->assertJsonStructure(['url']);
    }

    public function test_google_redirect_rejects_unlisted_redirect_uri_with_422(): void
    {
        Socialite::fake('google');

        $this->getJson('/api/auth/google/redirect?redirect_uri='.urlencode('https://evil.example.com/callback'))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['redirect_uri']);

        $this->getJson('/api/auth/google/redirect?redirect_uri='.urlencode('https://vpn.muqtaren.com/auth/google/callback.evil.com'))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['redirect_uri']);

        $this->getJson('/api/auth/google/redirect?redirect_uri=')
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['redirect_uri']);
    }

    public function test_google_callback_rejects_unlisted_redirect_uri_and_issues_customer_ability(): void
    {
        Socialite::fake('google', SocialiteUser::fake([
            'id' => 'google-allowlist-1',
            'email' => 'oauth.user@gmail.com',
        ]));

        $this->getJson('/api/auth/google/callback?redirect_uri='.urlencode('https://evil.example.com/steal'))
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['redirect_uri']);

        $this->assertDatabaseCount('users', 0);

        $response = $this->getJson('/api/auth/google/callback?redirect_uri='.urlencode('https://vpn.muqtaren.com/auth/google/callback'));

        $response->assertOk()
            ->assertJsonStructure(['token', 'user' => ['id', 'username', 'created_at']]);

        $token = $response->json('token');
        $accessToken = PersonalAccessToken::findToken($token);
        $this->assertNotNull($accessToken);
        $this->assertSame(['customer'], $accessToken->abilities);
    }
}
