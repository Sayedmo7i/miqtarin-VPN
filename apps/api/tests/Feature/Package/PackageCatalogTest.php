<?php

namespace Tests\Feature\Package;

use App\Models\Package;
use App\Models\User;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PackageCatalogTest extends TestCase
{
    public function test_catalog_lists_only_active_packages_for_authenticated_customer(): void
    {
        $customer = User::factory()->create();
        Sanctum::actingAs($customer);

        $active = Package::factory()->create(['name' => 'Active SKU', 'price_egp' => 50]);
        Package::factory()->inactive()->create(['name' => 'Hidden SKU', 'price_egp' => 10]);

        $response = $this->getJson('/api/packages');

        $response->assertOk();
        $response->assertJsonCount(1, 'data');
        $response->assertJsonPath('data.0.id', $active->id);
        $response->assertJsonPath('data.0.name', 'Active SKU');
        $response->assertJsonMissing(['data' => [['name' => 'Hidden SKU']]]);
        $response->assertJsonStructure([
            'data' => [
                [
                    'id',
                    'name',
                    'traffic_quota_gb',
                    'duration_days',
                    'concurrent_connection_limit',
                    'price_egp',
                    'profile_sni',
                    'profile_security',
                ],
            ],
        ]);
    }

    public function test_catalog_requires_authentication(): void
    {
        Package::factory()->create();

        $this->getJson('/api/packages')->assertUnauthorized();
    }
}
