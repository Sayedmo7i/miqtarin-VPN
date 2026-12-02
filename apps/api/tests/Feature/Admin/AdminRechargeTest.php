<?php

namespace Tests\Feature\Admin;

use App\Models\PaymentGateway;
use App\Models\RechargeRequest;
use App\Models\SmsLog;
use App\Models\User;
use App\Models\Wallet;
use App\Models\WalletTransaction;
use App\Services\WalletService;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminRechargeTest extends TestCase
{
    private function pendingRecharge(User $user, int $amount = 100): RechargeRequest
    {
        $gateway = PaymentGateway::factory()->vodafoneCash()->create();

        return RechargeRequest::query()->create([
            'user_id' => $user->id,
            'amount_egp' => $amount,
            'transfer_name' => '01099998888',
            'gateway_code' => $gateway->gatewayCode(),
            'status' => RechargeRequest::STATUS_PENDING,
        ]);
    }

    public function test_non_admin_cannot_access_admin_recharge_routes(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $this->getJson('/api/admin/recharges')->assertForbidden();
        $this->getJson('/api/admin/sms-logs')->assertForbidden();
    }

    public function test_admin_can_list_pending_recharges_and_sms_logs(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        Sanctum::actingAs($admin, ['admin']);

        $pending = $this->pendingRecharge($customer);
        RechargeRequest::query()->create([
            'user_id' => $customer->id,
            'amount_egp' => 50,
            'transfer_name' => '01011112222',
            'gateway_code' => $pending->gateway_code,
            'status' => RechargeRequest::STATUS_APPROVED,
            'payment_intent_id' => 'ref-existing-1',
            'processed_at' => now(),
        ]);

        SmsLog::query()->create([
            'channel' => SmsLog::CHANNEL_SMS_WEBHOOK,
            'sender' => 'VF-Cash',
            'content' => 'test sms',
            'status' => SmsLog::STATUS_AWAITING_MATCH,
        ]);

        $this->getJson('/api/admin/recharges?status=pending')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $pending->id)
            ->assertJsonPath('data.0.username', $customer->username);

        $this->getJson('/api/admin/sms-logs')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.content', 'test sms');
    }

    public function test_manual_approve_credits_wallet_once_and_is_idempotent(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        Sanctum::actingAs($admin, ['admin']);

        $recharge = $this->pendingRecharge($customer, 175);

        $first = $this->postJson("/api/admin/recharges/{$recharge->id}/approve");
        $first->assertOk()
            ->assertJsonPath('credited', true)
            ->assertJsonPath('already_processed', false)
            ->assertJsonPath('data.status', RechargeRequest::STATUS_APPROVED);

        $wallet = Wallet::query()->where('user_id', $customer->id)->firstOrFail();
        $this->assertSame(175, $wallet->balance_egp);
        $this->assertSame(
            1,
            WalletTransaction::query()
                ->where('wallet_id', $wallet->id)
                ->where('reference', sprintf('recharge:%d:manual', $recharge->id))
                ->count(),
        );

        $second = $this->postJson("/api/admin/recharges/{$recharge->id}/approve");
        $second->assertOk()
            ->assertJsonPath('credited', false)
            ->assertJsonPath('already_processed', true);

        $wallet->refresh();
        $this->assertSame(175, $wallet->balance_egp);
        $this->assertSame(
            1,
            WalletTransaction::query()
                ->where('wallet_id', $wallet->id)
                ->where('type', WalletTransaction::TYPE_CREDIT)
                ->count(),
        );
    }

    public function test_reject_sets_status_and_reason_and_is_idempotent(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        Sanctum::actingAs($admin, ['admin']);

        $recharge = $this->pendingRecharge($customer);

        $first = $this->postJson("/api/admin/recharges/{$recharge->id}/reject", [
            'reason' => 'مبلغ غير متطابق مع التحويل',
        ]);
        $first->assertOk()
            ->assertJsonPath('already_processed', false)
            ->assertJsonPath('data.status', RechargeRequest::STATUS_REJECTED)
            ->assertJsonPath('data.notes', 'مبلغ غير متطابق مع التحويل');

        $second = $this->postJson("/api/admin/recharges/{$recharge->id}/reject", [
            'reason' => 'سبب آخر',
        ]);
        $second->assertOk()
            ->assertJsonPath('already_processed', true)
            ->assertJsonPath('data.notes', 'مبلغ غير متطابق مع التحويل');

        $wallet = app(WalletService::class)->getOrCreateWallet($customer);
        $this->assertSame(0, $wallet->balance_egp);
    }

    public function test_cannot_approve_rejected_or_reject_approved(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();
        Sanctum::actingAs($admin, ['admin']);

        $recharge = $this->pendingRecharge($customer);

        $this->postJson("/api/admin/recharges/{$recharge->id}/reject", [
            'reason' => 'مرفوض للاختبار',
        ])->assertOk();

        $this->postJson("/api/admin/recharges/{$recharge->id}/approve")
            ->assertStatus(422);

        $approved = $this->pendingRecharge($customer);
        app(WalletService::class)->credit($customer, 1, 'setup');
        $this->postJson("/api/admin/recharges/{$approved->id}/approve")->assertOk();

        $this->postJson("/api/admin/recharges/{$approved->id}/reject", [
            'reason' => 'لا يمكن بعد الاعتماد',
        ])->assertStatus(422);
    }
}
