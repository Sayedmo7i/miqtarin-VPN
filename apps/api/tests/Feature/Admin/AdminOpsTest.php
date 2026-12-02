<?php

namespace Tests\Feature\Admin;

use App\Models\SmsLog;
use App\Models\User;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminOpsTest extends TestCase
{
    public function test_non_admin_cannot_access_ops_endpoints(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->getJson('/api/admin/ops/sms-bridge')->assertForbidden();
        $this->getJson('/api/admin/ops/panel-sync')->assertForbidden();
    }

    public function test_admin_sms_bridge_ops_summary(): void
    {
        Carbon::setTestNow('2026-06-15 10:00:00');
        Sanctum::actingAs(User::factory()->admin()->create(), ['admin']);

        $success = SmsLog::query()->create([
            'channel' => SmsLog::CHANNEL_SMS_WEBHOOK,
            'content' => 'ok',
            'status' => SmsLog::STATUS_SUCCESS,
        ]);
        SmsLog::query()->whereKey($success->id)->update([
            'created_at' => now()->subHours(2),
            'updated_at' => now()->subHours(2),
        ]);

        SmsLog::query()->create([
            'channel' => SmsLog::CHANNEL_SMS_WEBHOOK,
            'content' => 'bad',
            'status' => SmsLog::STATUS_FAILED,
        ]);
        SmsLog::query()
            ->where('content', 'bad')
            ->update([
                'created_at' => now()->subHours(1),
                'updated_at' => now()->subHours(1),
            ]);

        SmsLog::query()->create([
            'channel' => SmsLog::CHANNEL_SMS_WEBHOOK,
            'content' => 'old fail',
            'status' => SmsLog::STATUS_FAILED,
        ]);
        SmsLog::query()
            ->where('content', 'old fail')
            ->update([
                'created_at' => now()->subDays(3),
                'updated_at' => now()->subDays(3),
            ]);

        $this->getJson('/api/admin/ops/sms-bridge')
            ->assertOk()
            ->assertJsonPath('data.failures.last_24h', 1)
            ->assertJsonPath('data.failures.total', 2)
            ->assertJsonPath('data.success_last_24h', 1)
            ->assertJsonStructure(['data' => ['last_webhook_at', 'last_webhook_at_cairo']]);

        Carbon::setTestNow();
    }

    public function test_admin_panel_sync_lists_users_with_errors(): void
    {
        $admin = User::factory()->admin()->create();
        $failed = User::factory()->create([
            'last_panel_sync_error' => 'Marzban syncActiveEntitlement failed: timeout',
            'last_panel_synced_at' => now()->subDay(),
        ]);
        User::factory()->create([
            'last_panel_sync_error' => null,
            'last_panel_synced_at' => now(),
        ]);

        Sanctum::actingAs($admin, ['admin']);

        $this->getJson('/api/admin/ops/panel-sync')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $failed->id)
            ->assertJsonPath('data.0.last_panel_sync_error', $failed->last_panel_sync_error);
    }

    public function test_webhook_rejection_log_does_not_contain_secret(): void
    {
        Log::spy();

        $this->postJson('/webhooks/sms-payment?gateway=missing&secret=top-secret-123', [
            'content' => 'test',
        ])->assertStatus(403);

        Log::shouldHaveReceived('warning')
            ->once()
            ->withArgs(function (string $message, array $context): bool {
                $encoded = json_encode($context);

                return $message === 'SMS payment webhook rejected'
                    && is_string($encoded)
                    && ! str_contains($encoded, 'top-secret-123');
            });
    }
}
