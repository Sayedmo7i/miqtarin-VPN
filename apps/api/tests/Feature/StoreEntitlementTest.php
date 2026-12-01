<?php

namespace Tests\Feature;

use App\Models\Entitlement;
use App\Models\Package;
use App\Models\User;
use App\Services\EntitlementService;
use App\Services\WalletService;
use Illuminate\Support\Carbon;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class StoreEntitlementTest extends TestCase
{
    public function test_purchase_deducts_wallet_and_creates_active_entitlement(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $package = Package::factory()->create(['price_egp' => 120, 'duration_days' => 30]);

        app(WalletService::class)->credit($user, 200, 'top-up');

        $response = $this->postJson('/api/store/purchase', ['package_id' => $package->id]);

        $response->assertCreated()
            ->assertJsonPath('entitlement.status', 'active')
            ->assertJsonPath('entitlement.package_id', $package->id)
            ->assertJsonPath('entitlement.queue_position', null);

        $this->assertSame(80, $user->wallet->fresh()->balance_egp);
        $this->assertDatabaseHas('entitlements', [
            'user_id' => $user->id,
            'package_id' => $package->id,
            'status' => Entitlement::STATUS_ACTIVE,
        ]);
        $this->assertDatabaseHas('wallet_transactions', [
            'type' => 'debit',
            'amount_egp' => 120,
        ]);
    }

    public function test_purchase_rejects_insufficient_balance(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $package = Package::factory()->create(['price_egp' => 100]);
        app(WalletService::class)->credit($user, 50, 'partial');

        $response = $this->postJson('/api/store/purchase', ['package_id' => $package->id]);

        $response->assertUnprocessable();
        $this->assertSame(50, $user->wallet->fresh()->balance_egp);
        $this->assertDatabaseCount('entitlements', 0);
        $this->assertDatabaseCount('wallet_transactions', 1);
    }

    public function test_second_purchase_while_active_becomes_queued(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $first = Package::factory()->create(['price_egp' => 50, 'name' => 'First']);
        $second = Package::factory()->create(['price_egp' => 60, 'name' => 'Second']);

        app(WalletService::class)->credit($user, 500, 'top-up');

        $this->postJson('/api/store/purchase', ['package_id' => $first->id])->assertCreated();
        $queued = $this->postJson('/api/store/purchase', ['package_id' => $second->id]);

        $queued->assertCreated()
            ->assertJsonPath('entitlement.status', 'queued')
            ->assertJsonPath('entitlement.queue_position', 1);

        $this->assertDatabaseHas('entitlements', [
            'user_id' => $user->id,
            'status' => Entitlement::STATUS_ACTIVE,
            'package_id' => $first->id,
        ]);
        $this->assertDatabaseHas('entitlements', [
            'user_id' => $user->id,
            'status' => Entitlement::STATUS_QUEUED,
            'package_id' => $second->id,
            'queue_position' => 1,
        ]);
    }

    public function test_entitlements_list_orders_active_then_queue_position(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $packages = Package::factory()->count(3)->create(['price_egp' => 10]);
        app(WalletService::class)->credit($user, 100, 'top-up');

        foreach ($packages as $package) {
            $this->postJson('/api/store/purchase', ['package_id' => $package->id])->assertCreated();
        }

        $response = $this->getJson('/api/entitlements');

        $response->assertOk();
        $response->assertJsonCount(3, 'data');
        $response->assertJsonPath('data.0.status', 'active');
        $response->assertJsonPath('data.1.status', 'queued');
        $response->assertJsonPath('data.1.queue_position', 1);
        $response->assertJsonPath('data.2.status', 'queued');
        $response->assertJsonPath('data.2.queue_position', 2);
    }

    public function test_queue_advances_when_active_expires_by_time(): void
    {
        Carbon::setTestNow('2026-01-01 12:00:00');

        $user = User::factory()->create();
        $service = app(EntitlementService::class);

        $first = Package::factory()->create(['duration_days' => 7, 'price_egp' => 10]);
        $second = Package::factory()->create(['duration_days' => 30, 'price_egp' => 10]);

        app(WalletService::class)->credit($user, 100, 'top-up');
        $service->purchase($user, $first);
        $queued = $service->purchase($user, $second);

        Carbon::setTestNow('2026-01-10 12:00:01');

        $promoted = $service->advanceQueue($user);

        $this->assertNotNull($promoted);
        $this->assertSame($queued->id, $promoted->id);
        $this->assertSame(Entitlement::STATUS_ACTIVE, $promoted->fresh()->status);
        $this->assertNotNull($promoted->starts_at);
        $this->assertNotNull($promoted->ends_at);

        $this->assertDatabaseHas('entitlements', [
            'id' => $queued->id,
            'status' => Entitlement::STATUS_ACTIVE,
        ]);
        $this->assertDatabaseHas('entitlements', [
            'user_id' => $user->id,
            'status' => Entitlement::STATUS_EXPIRED,
        ]);

        Carbon::setTestNow();
    }

    public function test_queue_advances_when_active_traffic_exhausted(): void
    {
        $user = User::factory()->create();
        $service = app(EntitlementService::class);

        $first = Package::factory()->create(['price_egp' => 10]);
        $second = Package::factory()->create(['price_egp' => 10]);

        app(WalletService::class)->credit($user, 100, 'top-up');
        $active = $service->purchase($user, $first);
        $queued = $service->purchase($user, $second);

        $service->markTrafficExhausted($active);

        $this->assertDatabaseHas('entitlements', [
            'id' => $active->id,
            'status' => Entitlement::STATUS_EXHAUSTED,
            'traffic_exhausted' => true,
        ]);
        $this->assertDatabaseHas('entitlements', [
            'id' => $queued->id,
            'status' => Entitlement::STATUS_ACTIVE,
        ]);
    }

    public function test_process_ended_active_entitlements_command_advances_queues(): void
    {
        Carbon::setTestNow('2026-06-01 00:00:00');

        $user = User::factory()->create();
        $service = app(EntitlementService::class);

        $first = Package::factory()->create(['duration_days' => 1, 'price_egp' => 5]);
        $second = Package::factory()->create(['duration_days' => 1, 'price_egp' => 5]);

        app(WalletService::class)->credit($user, 50, 'top-up');
        $service->purchase($user, $first);
        $service->purchase($user, $second);

        Carbon::setTestNow('2026-06-03 00:00:00');

        $this->artisan('entitlements:advance-queue')->assertSuccessful();

        $this->assertSame(1, Entitlement::query()
            ->where('user_id', $user->id)
            ->where('status', Entitlement::STATUS_ACTIVE)
            ->count());
        $this->assertSame(1, Entitlement::query()
            ->where('user_id', $user->id)
            ->where('status', Entitlement::STATUS_EXPIRED)
            ->count());

        Carbon::setTestNow();
    }

    public function test_purchase_requires_authentication(): void
    {
        $package = Package::factory()->create();

        $this->postJson('/api/store/purchase', ['package_id' => $package->id])
            ->assertUnauthorized();
    }

    public function test_purchase_rejects_inactive_package(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $package = Package::factory()->inactive()->create(['price_egp' => 10]);
        app(WalletService::class)->credit($user, 100, 'top-up');

        $this->postJson('/api/store/purchase', ['package_id' => $package->id])
            ->assertUnprocessable();

        $this->assertDatabaseCount('entitlements', 0);
        $this->assertSame(100, $user->wallet->fresh()->balance_egp);
    }
}
