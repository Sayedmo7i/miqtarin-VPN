<?php

namespace Tests\Feature;

use App\Models\AppRelease;
use App\Models\Package;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class PublicCatalogTest extends TestCase
{
    public function test_public_packages_returns_only_active_packages_without_internal_panel_secrets(): void
    {
        $expensive = Package::factory()->create([
            'name' => 'Pro 300GB',
            'description' => 'Fast streaming & gaming',
            'traffic_quota_gb' => 300,
            'duration_days' => 30,
            'concurrent_connection_limit' => 5,
            'price_egp' => 199,
            'is_active' => true,
            'profile_type' => 'vless',
            'profile_host' => 'secret-vpn-node.internal',
            'profile_port' => 8443,
            'profile_security' => 'reality',
            'profile_sni' => 'secret-sni.example.com',
            'profile_alpn' => 'h2,http/1.1',
            'profile_fingerprint' => 'chrome',
            'profile_allow_insecure' => false,
            'profile_network' => 'tcp',
        ]);

        $starter = Package::factory()->create([
            'name' => 'Starter 100GB',
            'description' => 'Daily browsing',
            'traffic_quota_gb' => 100,
            'duration_days' => 30,
            'concurrent_connection_limit' => 2,
            'price_egp' => 79,
            'is_active' => true,
            'profile_host' => 'starter-node.internal',
            'profile_sni' => 'hidden-sni.example.net',
        ]);

        Package::factory()->inactive()->create([
            'name' => 'Archived SKU',
            'price_egp' => 10,
        ]);

        $response = $this->getJson('/api/public/packages');

        $response->assertOk()
            ->assertJsonCount(2, 'data')
            ->assertJsonPath('data.0.id', $starter->id)
            ->assertJsonPath('data.0.name', 'Starter 100GB')
            ->assertJsonPath('data.0.price_egp', 79)
            ->assertJsonPath('data.1.id', $expensive->id)
            ->assertJsonPath('data.1.name', 'Pro 300GB')
            ->assertJsonPath('data.1.price_egp', 199)
            ->assertJsonStructure([
                'data' => [
                    [
                        'id',
                        'name',
                        'description',
                        'traffic_quota_gb',
                        'duration_days',
                        'concurrent_connection_limit',
                        'price_egp',
                    ],
                ],
            ]);

        $raw = (string) $response->getContent();
        $this->assertStringNotContainsString('Archived SKU', $raw);
        $this->assertStringNotContainsString('secret-vpn-node.internal', $raw);
        $this->assertStringNotContainsString('starter-node.internal', $raw);
        $this->assertStringNotContainsString('secret-sni.example.com', $raw);
        $this->assertStringNotContainsString('hidden-sni.example.net', $raw);

        foreach ($response->json('data') as $item) {
            $this->assertSame([
                'id',
                'name',
                'description',
                'traffic_quota_gb',
                'duration_days',
                'concurrent_connection_limit',
                'price_egp',
            ], array_keys($item));
        }
    }

    public function test_public_releases_returns_latest_active_per_platform_and_ordered_history(): void
    {
        $oldAndroid = AppRelease::factory()->android()->create([
            'version' => '1.0.0',
            'published_at' => Carbon::parse('2026-10-01 10:00:00'),
        ]);

        $latestAndroid = AppRelease::factory()->android()->create([
            'version' => '1.1.0',
            'published_at' => Carbon::parse('2026-11-01 10:00:00'),
        ]);

        // Newer but inactive: must NOT appear in latest or history.
        AppRelease::factory()->android()->inactive()->create([
            'version' => '1.2.0-rc1',
            'published_at' => Carbon::parse('2026-12-01 10:00:00'),
        ]);

        // Tie-breaker on same published_at: higher id wins.
        $windowsTieFirst = AppRelease::factory()->windows()->create([
            'version' => '2.0.0',
            'published_at' => Carbon::parse('2026-11-15 12:00:00'),
        ]);

        $windowsTieSecond = AppRelease::factory()->windows()->create([
            'version' => '2.0.1',
            'published_at' => Carbon::parse('2026-11-15 12:00:00'),
        ]);

        $iosGuide = AppRelease::factory()->iosGuide()->create([
            'version' => '2026.11',
            'published_at' => Carbon::parse('2026-11-10 08:00:00'),
        ]);

        $response = $this->getJson('/api/public/releases');

        $response->assertOk()
            ->assertJsonPath('latest.android.id', $latestAndroid->id)
            ->assertJsonPath('latest.android.version', '1.1.0')
            ->assertJsonPath('latest.windows.id', $windowsTieSecond->id)
            ->assertJsonPath('latest.windows.version', '2.0.1')
            ->assertJsonPath('latest.ios_guide.id', $iosGuide->id)
            ->assertJsonPath('latest.ios_guide.sha256', null)
            ->assertJsonCount(5, 'history');

        $historyIds = array_column($response->json('history'), 'id');
        $this->assertSame([
            $windowsTieSecond->id,
            $windowsTieFirst->id,
            $iosGuide->id,
            $latestAndroid->id,
            $oldAndroid->id,
        ], $historyIds);
    }

    public function test_public_releases_returns_null_for_platforms_without_active_release(): void
    {
        $android = AppRelease::factory()->android()->create([
            'version' => '1.0.0',
        ]);

        AppRelease::factory()->windows()->inactive()->create([
            'version' => '1.0.0',
        ]);

        $response = $this->getJson('/api/public/releases');

        $response->assertOk()
            ->assertJsonPath('latest.android.id', $android->id)
            ->assertJsonPath('latest.windows', null)
            ->assertJsonPath('latest.ios_guide', null)
            ->assertJsonCount(1, 'history');
    }

    public function test_public_catalog_endpoints_are_rate_limited(): void
    {
        Package::factory()->create();

        for ($i = 0; $i < 60; $i++) {
            $this->getJson('/api/public/packages')->assertOk();
        }

        $this->getJson('/api/public/packages')->assertStatus(429);
        $this->getJson('/api/public/releases')->assertStatus(429);
    }
}
