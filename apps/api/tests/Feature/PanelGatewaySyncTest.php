<?php

namespace Tests\Feature;

use App\Models\Entitlement;
use App\Models\Package;
use App\Models\User;
use App\Services\EntitlementService;
use App\Services\Panel\FakePanelGateway;
use App\Services\Panel\MarzbanPanelGateway;
use App\Services\WalletService;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Http;
use Tests\TestCase;

class PanelGatewaySyncTest extends TestCase
{
    public function test_purchase_active_entitlement_syncs_panel_and_sets_marzban_username(): void
    {
        $user = User::factory()->create();
        $package = Package::factory()->create([
            'traffic_quota_gb' => 10,
            'duration_days' => 30,
            'profile_type' => 'vless',
            'profile_security' => 'reality',
            'profile_sni' => 'ea.com',
            'concurrent_connection_limit' => 3,
            'price_egp' => 50,
        ]);

        app(WalletService::class)->credit($user, 100, 'top-up');
        app(EntitlementService::class)->purchase($user, $package);

        $user->refresh();
        $this->assertSame('mq_'.$user->id, $user->marzban_username);
        $this->assertNotNull($user->last_panel_synced_at);
        $this->assertNull($user->last_panel_sync_error);

        $fake = app(FakePanelGateway::class);
        $this->assertCount(1, $fake->syncCalls());

        $call = $fake->lastSync();
        $this->assertNotNull($call);
        $this->assertSame($user->id, $call['user_id']);
        $this->assertSame('active', $call['payload']['status']);
        $this->assertSame(10 * 1_073_741_824, $call['payload']['data_limit']);
        $this->assertSame(['vless' => []], $call['payload']['proxies']);
        $this->assertSame(['vless' => ['VLESS TCP REALITY']], $call['payload']['inbounds']);
        $this->assertStringContainsString('concurrent=3', $call['payload']['note']);
        $this->assertStringContainsString('sni=ea.com', $call['payload']['note']);
    }

    public function test_queued_purchase_does_not_sync_panel(): void
    {
        $user = User::factory()->create();
        $first = Package::factory()->create(['price_egp' => 10]);
        $second = Package::factory()->create(['price_egp' => 10]);
        $service = app(EntitlementService::class);

        app(WalletService::class)->credit($user, 100, 'top-up');
        $service->purchase($user, $first);

        $fake = app(FakePanelGateway::class);
        $fake->reset();

        $service->purchase($user, $second);

        $this->assertCount(0, $fake->syncCalls());
    }

    public function test_queue_advance_resyncs_panel_for_new_active_package(): void
    {
        Carbon::setTestNow('2026-01-01 12:00:00');

        $user = User::factory()->create();
        $service = app(EntitlementService::class);
        $first = Package::factory()->create([
            'duration_days' => 7,
            'traffic_quota_gb' => 5,
            'profile_type' => 'vless',
            'price_egp' => 10,
        ]);
        $second = Package::factory()->create([
            'duration_days' => 30,
            'traffic_quota_gb' => 100,
            'profile_type' => 'vless',
            'price_egp' => 10,
        ]);

        app(WalletService::class)->credit($user, 200, 'top-up');
        $service->purchase($user, $first);
        $queued = $service->purchase($user, $second);

        $fake = app(FakePanelGateway::class);
        $fake->reset();

        Carbon::setTestNow('2026-01-10 12:00:01');
        $promoted = $service->advanceQueue($user);

        $this->assertNotNull($promoted);
        $this->assertSame($queued->id, $promoted->id);

        $this->assertCount(1, $fake->syncCalls());
        $call = $fake->lastSync();
        $this->assertNotNull($call);
        $this->assertSame($queued->id, $call['entitlement_id']);
        $this->assertSame(100 * 1_073_741_824, $call['payload']['data_limit']);

        Carbon::setTestNow();
    }

    public function test_queue_advance_without_successor_disables_panel_user(): void
    {
        Carbon::setTestNow('2026-06-01 00:00:00');

        $user = User::factory()->create();
        $service = app(EntitlementService::class);
        $package = Package::factory()->create(['duration_days' => 1, 'price_egp' => 5]);

        app(WalletService::class)->credit($user, 50, 'top-up');
        $service->purchase($user, $package);

        $fake = app(FakePanelGateway::class);
        $fake->reset();

        Carbon::setTestNow('2026-06-03 00:00:00');
        $service->advanceQueue($user);

        $call = $fake->lastSync();
        $this->assertNotNull($call);
        $this->assertNull($call['entitlement_id']);
        $this->assertSame('disabled', $call['payload']['status']);
        $this->assertSame(0, $call['payload']['data_limit']);

        Carbon::setTestNow();
    }

    public function test_marzban_panel_gateway_posts_when_user_missing_and_persists_vless_uuid(): void
    {
        Http::fake([
            'https://panel.example/api/admin/token' => Http::response(['access_token' => 'test-token'], 200),
            'https://panel.example/api/user/mq_1' => Http::response(['detail' => 'User not found'], 404),
            'https://panel.example/api/user' => Http::response([
                'username' => 'mq_1',
                'proxies' => [
                    'vless' => ['id' => '11111111-2222-3333-4444-555555555555'],
                ],
            ], 200),
        ]);

        config([
            'marzban.base_url' => 'https://panel.example',
            'marzban.admin_user' => 'admin',
            'marzban.admin_password' => 'secret',
            'marzban.default_inbounds' => ['vless' => ['VLESS TCP REALITY']],
        ]);

        $user = User::factory()->create(['marzban_username' => 'mq_1', 'marzban_vless_uuid' => null]);
        $package = Package::factory()->create([
            'traffic_quota_gb' => 1,
            'duration_days' => 7,
            'profile_type' => 'vless',
            'profile_security' => 'reality',
            'profile_sni' => 'ea.com',
            'concurrent_connection_limit' => 2,
        ]);
        $entitlement = Entitlement::factory()->create([
            'user_id' => $user->id,
            'package_id' => $package->id,
            'status' => Entitlement::STATUS_ACTIVE,
            'starts_at' => now(),
            'ends_at' => now()->addDays(7),
            'duration_days' => 7,
            'traffic_quota_gb' => 1,
        ]);

        app(MarzbanPanelGateway::class)->syncActiveEntitlement($user, $entitlement->load('package'));

        $user->refresh();
        $this->assertSame('11111111-2222-3333-4444-555555555555', $user->marzban_vless_uuid);

        Http::assertSentCount(3);
        Http::assertSent(function ($request) {
            if ($request->method() !== 'POST' || ! str_ends_with($request->url(), '/api/user')) {
                return false;
            }

            $body = $request->data();

            return ($body['inbounds']['vless'][0] ?? null) === 'VLESS TCP REALITY'
                && str_contains((string) ($body['note'] ?? ''), 'sni=ea.com')
                && str_contains((string) ($body['note'] ?? ''), 'concurrent=2');
        });
    }

    public function test_marzban_panel_gateway_puts_when_user_exists(): void
    {
        Http::fake([
            'https://panel.example/api/admin/token' => Http::response(['access_token' => 'test-token'], 200),
            'https://panel.example/api/user/mq_99' => Http::response([
                'username' => 'mq_99',
                'proxies' => [
                    'vless' => ['id' => 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee'],
                ],
            ], 200),
        ]);

        config([
            'marzban.base_url' => 'https://panel.example',
            'marzban.admin_user' => 'admin',
            'marzban.admin_password' => 'secret',
            'marzban.default_inbounds' => ['vless' => ['VLESS TCP REALITY']],
        ]);

        $user = User::factory()->create([
            'marzban_username' => 'mq_99',
            'marzban_vless_uuid' => 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee',
        ]);
        $package = Package::factory()->create(['traffic_quota_gb' => 5, 'duration_days' => 14]);
        $entitlement = Entitlement::factory()->create([
            'user_id' => $user->id,
            'package_id' => $package->id,
            'status' => Entitlement::STATUS_ACTIVE,
            'starts_at' => now(),
            'ends_at' => now()->addDays(14),
            'duration_days' => 14,
            'traffic_quota_gb' => 5,
        ]);

        app(MarzbanPanelGateway::class)->syncActiveEntitlement($user, $entitlement->load('package'));

        Http::assertSentCount(2);
        Http::assertSent(fn ($request) => $request->method() === 'PUT'
            && str_ends_with($request->url(), '/api/user/mq_99'));
        Http::assertNotSent(fn ($request) => $request->method() === 'POST'
            && str_ends_with($request->url(), '/api/user'));
    }
}
