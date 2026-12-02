<?php

namespace Tests\Feature;

use App\Models\PaymentGateway;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class SecurityHardeningTest extends TestCase
{
    use RefreshDatabase;

    public function test_api_routes_enforce_security_headers_and_cors_boundaries(): void
    {
        $this->getJson('/api/health', ['Origin' => 'https://vpn.muqtaren.com'])
            ->assertOk()
            ->assertHeader('X-Frame-Options', 'DENY')
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
            ->assertHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
            ->assertHeader('Access-Control-Allow-Origin', 'https://vpn.muqtaren.com');

        $evilResponse = $this->getJson('/api/public/packages', ['Origin' => 'https://evil.example.com']);
        $evilResponse->assertOk();
        $this->assertNull($evilResponse->headers->get('Access-Control-Allow-Origin'));
    }

    public function test_post_recharges_rate_limits_excessive_submissions(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user, ['customer']);

        $gateway = PaymentGateway::query()->create([
            'name' => 'Vodafone Cash',
            'code' => PaymentGateway::CODE_VODAFONE_CASH,
            'is_active' => true,
            'webhook_secret' => 'sec-throttle-test',
            'phone' => '01012345678',
        ]);

        for ($i = 0; $i < 10; $i++) {
            $this->postJson('/api/recharges', [
                'amount' => 100,
                'gateway_code' => $gateway->gatewayCode(),
                'sender_detail' => '01099887766',
            ])->assertCreated();
        }

        $this->postJson('/api/recharges', [
            'amount' => 100,
            'gateway_code' => $gateway->gatewayCode(),
            'sender_detail' => '01099887766',
        ])->assertStatus(429);
    }

    public function test_export_profile_rate_limits_excessive_requests(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user, ['customer']);

        for ($i = 0; $i < 10; $i++) {
            $this->getJson('/api/export-profile')->assertNotFound();
            $this->getJson('/api/entitlements/active/export')->assertNotFound();
        }

        $this->getJson('/api/export-profile')->assertStatus(429);
        $this->getJson('/api/entitlements/active/export')->assertStatus(429);
    }
}
