<?php

namespace Tests\Feature;

use App\Models\Entitlement;
use App\Models\Package;
use App\Models\User;
use App\Services\EntitlementService;
use App\Services\ExportProfileService;
use App\Services\WalletService;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class ExportProfileTest extends TestCase
{
    public function test_export_profile_requires_authentication(): void
    {
        $this->getJson('/api/export-profile')->assertUnauthorized();
    }

    public function test_export_profile_returns_404_without_active_entitlement(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->getJson('/api/export-profile')
            ->assertNotFound()
            ->assertJsonPath('message', 'No active entitlement.');

        $this->getJson('/api/entitlements/active/export')
            ->assertNotFound();
    }

    public function test_export_profile_returns_vless_uri_for_active_entitlement(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $package = Package::factory()->create([
            'name' => 'باقة تصدير',
            'profile_host' => 'edge.muqtaren.vpn',
            'profile_port' => 8443,
            'profile_security' => 'tls',
            'profile_sni' => 'ea.com',
            'profile_fingerprint' => 'chrome',
            'profile_network' => 'tcp',
            'price_egp' => 50,
        ]);

        app(WalletService::class)->credit($user, 100, 'top-up');
        app(EntitlementService::class)->purchase($user, $package);

        $response = $this->getJson('/api/export-profile');

        $response->assertOk()
            ->assertJsonPath('format', 'vless');

        $export = $response->json('export_profile');
        $this->assertIsString($export);
        $this->assertStringStartsWith('vless://', $export);
        $this->assertStringContainsString('@edge.muqtaren.vpn:8443?', $export);
        $this->assertStringContainsString('encryption=none', $export);
        $this->assertStringContainsString('security=tls', $export);
        $this->assertStringContainsString('sni=ea.com', $export);
        $this->assertStringContainsString('type=tcp', $export);
        $this->assertStringContainsString('fp=chrome', $export);
        $this->assertStringContainsString(rawurlencode('باقة تصدير'), $export);
    }

    public function test_export_profile_uses_marzban_vless_uuid_when_set(): void
    {
        $user = User::factory()->create([
            'marzban_vless_uuid' => '11111111-2222-3333-4444-555555555555',
        ]);
        Sanctum::actingAs($user);

        $package = Package::factory()->create(['price_egp' => 10]);
        app(WalletService::class)->credit($user, 100, 'top-up');
        $entitlement = app(EntitlementService::class)->purchase($user, $package);

        $service = app(ExportProfileService::class);
        $this->assertSame(
            '11111111-2222-3333-4444-555555555555',
            $service->resolveClientUuid($user, $entitlement),
        );

        $response = $this->getJson('/api/export-profile');
        $export = $response->json('export_profile');
        $this->assertStringStartsWith(
            'vless://11111111-2222-3333-4444-555555555555@',
            $export,
        );
    }

    public function test_queued_entitlement_does_not_grant_export(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $first = Package::factory()->create(['price_egp' => 10]);
        $second = Package::factory()->create(['price_egp' => 10]);

        app(WalletService::class)->credit($user, 100, 'top-up');
        app(EntitlementService::class)->purchase($user, $first);
        app(EntitlementService::class)->purchase($user, $second);

        Entitlement::query()
            ->where('user_id', $user->id)
            ->where('status', Entitlement::STATUS_ACTIVE)
            ->update(['status' => Entitlement::STATUS_EXPIRED]);

        $this->getJson('/api/export-profile')->assertNotFound();
    }
}
