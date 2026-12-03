<?php

namespace Tests\Feature\Package;

use App\Models\User;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminPackageCrudTest extends TestCase
{
    private function validPayload(): array
    {
        return [
            'name' => 'Store SKU',
            'traffic_quota_gb' => 100,
            'duration_days' => 30,
            'concurrent_connection_limit' => 3,
            'price_egp' => 99,
            'profile_type' => 'vless',
            'profile_host' => 'edge.muqtaren.vpn',
            'profile_port' => 8443,
            'profile_security' => 'tls',
            'profile_sni' => 'ea.com',
            'profile_alpn' => 'h2',
            'profile_fingerprint' => 'firefox',
            'profile_allow_insecure' => false,
            'profile_network' => 'tcp',
        ];
    }

    public function test_non_admin_cannot_manage_packages(): void
    {
        $customer = User::factory()->create();
        Sanctum::actingAs($customer);

        $this->postJson('/api/admin/packages', $this->validPayload())->assertForbidden();
    }

    public function test_admin_can_crud_packages_with_connection_profile(): void
    {
        $admin = User::factory()->admin()->create();
        Sanctum::actingAs($admin, ['admin']);

        $create = $this->postJson('/api/admin/packages', $this->validPayload());
        $create->assertCreated();
        $id = $create->json('data.id');

        $this->getJson('/api/admin/packages')
            ->assertOk()
            ->assertJsonCount(1, 'data');

        $this->getJson("/api/admin/packages/{$id}")
            ->assertOk()
            ->assertJsonPath('data.connection_profile.port', 8443);

        $this->putJson("/api/admin/packages/{$id}", [
            'name' => 'Updated SKU',
            'price_egp' => 109,
        ])
            ->assertOk()
            ->assertJsonPath('data.name', 'Updated SKU')
            ->assertJsonPath('data.price_egp', 109)
            ->assertJsonPath('data.connection_profile.host', 'edge.muqtaren.vpn');

        $this->deleteJson("/api/admin/packages/{$id}")->assertNoContent();
        $this->assertDatabaseMissing('packages', ['id' => $id]);
    }

    public function test_unauthenticated_admin_routes_are_rejected(): void
    {
        $this->getJson('/api/admin/packages')->assertUnauthorized();
    }
}
