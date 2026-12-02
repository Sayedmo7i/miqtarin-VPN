<?php

namespace Tests\Feature\Package;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PackageValidationTest extends TestCase
{
    use RefreshDatabase;

    private function validPayload(): array
    {
        return [
            'name' => '150GB / 30 days',
            'traffic_quota_gb' => 150,
            'duration_days' => 30,
            'concurrent_connection_limit' => 5,
            'price_egp' => 120,
            'profile_type' => 'vless',
            'profile_host' => 'vpn.example.com',
            'profile_port' => 443,
            'profile_security' => 'tls',
            'profile_sni' => 'ea.com',
            'profile_fingerprint' => 'chrome',
        ];
    }

    public function test_create_package_requires_connection_profile_fields(): void
    {
        $admin = User::factory()->admin()->create();
        Sanctum::actingAs($admin, ['admin']);

        $response = $this->postJson('/api/admin/packages', [
            'name' => 'Incomplete',
            'traffic_quota_gb' => 10,
            'duration_days' => 7,
            'concurrent_connection_limit' => 1,
            'price_egp' => 50,
        ]);

        $response->assertUnprocessable();
        $response->assertJsonValidationErrors([
            'profile_type',
            'profile_host',
            'profile_port',
            'profile_security',
        ]);
    }

    public function test_tls_profile_requires_sni(): void
    {
        $admin = User::factory()->admin()->create();
        Sanctum::actingAs($admin, ['admin']);

        $payload = $this->validPayload();
        unset($payload['profile_sni']);

        $response = $this->postJson('/api/admin/packages', $payload);

        $response->assertUnprocessable();
        $response->assertJsonValidationErrors(['profile_sni']);
    }

    public function test_reality_profile_requires_sni(): void
    {
        $admin = User::factory()->admin()->create();
        Sanctum::actingAs($admin, ['admin']);

        $payload = $this->validPayload();
        $payload['profile_security'] = 'reality';
        unset($payload['profile_sni']);

        $response = $this->postJson('/api/admin/packages', $payload);

        $response->assertUnprocessable();
        $response->assertJsonValidationErrors(['profile_sni']);
    }

    public function test_valid_package_passes_validation(): void
    {
        $admin = User::factory()->admin()->create();
        Sanctum::actingAs($admin, ['admin']);

        $response = $this->postJson('/api/admin/packages', $this->validPayload());

        $response->assertCreated();
        $response->assertJsonPath('data.connection_profile.host', 'vpn.example.com');
        $response->assertJsonPath('data.connection_profile.sni', 'ea.com');
    }
}
