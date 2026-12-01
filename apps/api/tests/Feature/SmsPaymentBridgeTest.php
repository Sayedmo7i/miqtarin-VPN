<?php

namespace Tests\Feature;

use App\Models\PaymentGateway;
use App\Models\RechargeRequest;
use App\Models\SmsLog;
use App\Models\User;
use App\Services\SmsBridge\SmsPaymentParser;
use Tests\TestCase;

class SmsPaymentBridgeTest extends TestCase
{
    public const VODAFONE_EN_FIXTURE = 'Received EGP 150.00 from 01012345678. Your balance is updated. Ref: 987654321';

    public const VODAFONE_AR_FIXTURE = 'تم استلام مبلغ 150 جنيه من 01012345678 رقم العملية: 987654322';

    public const BANQUE_MISR_FIXTURE = 'تم اضافة مبلغ 200 EGP الى حساب رقم xxx5678';

    public function test_webhook_rejects_invalid_secret(): void
    {
        $gateway = PaymentGateway::factory()->vodafoneCash()->create([
            'webhook_secret' => 'correct-secret',
        ]);

        $response = $this->postJson('/webhooks/sms-payment?gateway=vodafone_cash&secret=wrong-secret', [
            'content' => self::VODAFONE_EN_FIXTURE,
        ]);

        $response->assertForbidden();
    }

    public function test_webhook_accepts_secret_via_header(): void
    {
        $gateway = PaymentGateway::factory()->vodafoneCash()->create([
            'webhook_secret' => 'header-secret',
        ]);

        $user = User::factory()->create();
        RechargeRequest::query()->create([
            'user_id' => $user->id,
            'amount_egp' => 150,
            'transfer_name' => '01012345678',
            'gateway_code' => $gateway->gatewayCode(),
            'status' => RechargeRequest::STATUS_PENDING,
        ]);

        $response = $this->postJson('/webhooks/sms-payment?gateway=vodafone_cash', [
            'content' => self::VODAFONE_EN_FIXTURE,
        ], [
            'X-Webhook-Secret' => 'header-secret',
        ]);

        $response->assertOk()->assertJsonPath('status', 'approved');
    }

    public function test_vodafone_english_fixture_parses_and_matches_pending_recharge(): void
    {
        $gateway = PaymentGateway::factory()->vodafoneCash()->create([
            'webhook_secret' => 'test-secret',
        ]);
        $user = User::factory()->create();

        RechargeRequest::query()->create([
            'user_id' => $user->id,
            'amount_egp' => 150,
            'transfer_name' => '01012345678',
            'gateway_code' => $gateway->gatewayCode(),
            'status' => RechargeRequest::STATUS_PENDING,
        ]);

        $response = $this->postJson(
            '/webhooks/sms-payment?gateway=vodafone_cash&secret=test-secret',
            ['content' => self::VODAFONE_EN_FIXTURE],
        );

        $response->assertOk()
            ->assertJsonPath('status', 'approved')
            ->assertJsonPath('reference_id', '987654321');

        $this->assertSame(150, $user->wallet->fresh()->balance_egp);
        $this->assertDatabaseHas('recharge_requests', [
            'user_id' => $user->id,
            'status' => RechargeRequest::STATUS_APPROVED,
            'payment_intent_id' => '987654321',
        ]);
        $this->assertDatabaseHas('sms_logs', [
            'status' => SmsLog::STATUS_SUCCESS,
        ]);
    }

    public function test_vodafone_arabic_fixture_parses(): void
    {
        $parser = app(SmsPaymentParser::class);
        $parsed = $parser->parseVodafoneCash(self::VODAFONE_AR_FIXTURE);

        $this->assertNotNull($parsed);
        $this->assertSame(150, $parsed->amountEgp);
        $this->assertSame('01012345678', $parsed->senderDetail);
        $this->assertSame('987654322', $parsed->referenceId);
    }

    public function test_banque_misr_fixture_parses(): void
    {
        $parser = app(SmsPaymentParser::class);
        $parsed = $parser->parseInstaPay(self::BANQUE_MISR_FIXTURE, 'banque_misr');

        $this->assertNotNull($parsed);
        $this->assertSame(200, $parsed->amountEgp);
        $this->assertSame('BM-5678', $parsed->referenceId);
    }

    public function test_unmatched_sms_stored_as_awaiting_match(): void
    {
        $gateway = PaymentGateway::factory()->vodafoneCash()->create([
            'webhook_secret' => 'await-secret',
        ]);

        $response = $this->postJson(
            '/webhooks/sms-payment?gateway=vodafone_cash&secret=await-secret',
            ['content' => self::VODAFONE_EN_FIXTURE],
        );

        $response->assertOk()->assertJsonPath('status', 'awaiting_match');

        $this->assertDatabaseHas('sms_logs', [
            'status' => SmsLog::STATUS_AWAITING_MATCH,
        ]);
    }

    public function test_recharge_create_retro_matches_awaiting_sms(): void
    {
        $gateway = PaymentGateway::factory()->vodafoneCash()->create([
            'webhook_secret' => 'retro-secret',
        ]);
        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        $this->postJson(
            '/webhooks/sms-payment?gateway=vodafone_cash&secret=retro-secret',
            ['content' => self::VODAFONE_EN_FIXTURE],
        )->assertJsonPath('status', 'awaiting_match');

        $response = $this->withToken($token)->postJson('/api/recharges', [
            'amount' => 150,
            'gateway_code' => $gateway->gatewayCode(),
            'sender_detail' => '01012345678',
        ]);

        $response->assertCreated()
            ->assertJsonPath('auto_approved', true)
            ->assertJsonPath('recharge.status', RechargeRequest::STATUS_APPROVED);

        $this->assertSame(150, $user->wallet->fresh()->balance_egp);
    }

    public function test_idempotent_when_reference_already_approved(): void
    {
        $gateway = PaymentGateway::factory()->vodafoneCash()->create([
            'webhook_secret' => 'idem-secret',
        ]);
        $user = User::factory()->create();

        RechargeRequest::query()->create([
            'user_id' => $user->id,
            'amount_egp' => 150,
            'transfer_name' => '01012345678',
            'gateway_code' => $gateway->gatewayCode(),
            'status' => RechargeRequest::STATUS_APPROVED,
            'payment_intent_id' => '987654321',
            'processed_at' => now(),
        ]);

        $response = $this->postJson(
            '/webhooks/sms-payment?gateway=vodafone_cash&secret=idem-secret',
            ['content' => self::VODAFONE_EN_FIXTURE],
        );

        $response->assertOk()->assertJsonPath('status', 'idempotent');
        $this->assertSame(0, $user->wallet->fresh()->balance_egp);
    }

    public function test_insta_pay_webhook_matches_by_amount(): void
    {
        $gateway = PaymentGateway::factory()->instapayBanqueMisr()->create([
            'webhook_secret' => 'ip-secret',
        ]);
        $user = User::factory()->create();

        RechargeRequest::query()->create([
            'user_id' => $user->id,
            'amount_egp' => 200,
            'transfer_name' => '01099998888',
            'gateway_code' => $gateway->gatewayCode(),
            'status' => RechargeRequest::STATUS_PENDING,
        ]);

        $response = $this->postJson(
            '/webhooks/sms-payment?gateway=instapay&secret=ip-secret',
            ['content' => self::BANQUE_MISR_FIXTURE],
        );

        $response->assertOk()->assertJsonPath('status', 'approved');
        $this->assertSame(200, $user->wallet->fresh()->balance_egp);
    }

    public function test_recharge_endpoint_requires_authentication(): void
    {
        $this->postJson('/api/recharges', [
            'amount' => 100,
            'gateway_code' => 'vodafone_cash:1',
            'sender_detail' => '01011112222',
        ])->assertUnauthorized();
    }
}
