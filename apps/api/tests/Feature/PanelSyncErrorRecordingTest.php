<?php

namespace Tests\Feature;

use App\Models\Package;
use App\Models\User;
use App\Services\EntitlementService;
use App\Services\Panel\FakePanelGateway;
use App\Services\WalletService;
use RuntimeException;
use Tests\TestCase;

class PanelSyncErrorRecordingTest extends TestCase
{
    public function test_failed_panel_sync_stores_error_on_user(): void
    {
        $user = User::factory()->create();
        $package = Package::factory()->create(['price_egp' => 25]);

        app(WalletService::class)->credit($user, 100, 'top-up');

        /** @var FakePanelGateway $fake */
        $fake = app(FakePanelGateway::class);
        $fake->failNextSync(new RuntimeException('Marzban syncActiveEntitlement failed: simulated'));

        try {
            app(EntitlementService::class)->purchase($user, $package);
            $this->fail('Expected panel sync failure to propagate.');
        } catch (RuntimeException $e) {
            $this->assertStringContainsString('simulated', $e->getMessage());
        }

        $user->refresh();
        $this->assertNull($user->last_panel_synced_at);
        $this->assertStringContainsString('simulated', (string) $user->last_panel_sync_error);
    }
}
