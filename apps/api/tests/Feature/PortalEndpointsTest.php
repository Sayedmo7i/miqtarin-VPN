<?php

namespace Tests\Feature;

use App\Models\PaymentGateway;
use App\Models\RechargeRequest;
use App\Models\User;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PortalEndpointsTest extends TestCase
{
    public function test_portal_endpoints_require_authentication(): void
    {
        $this->getJson('/api/recharges')->assertUnauthorized();
        $this->getJson('/api/payment-gateways')->assertUnauthorized();
    }

    public function test_recharges_index_isolates_user_records_and_orders_newest_first(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();

        $first = RechargeRequest::query()->create([
            'user_id' => $user->id,
            'amount_egp' => 100,
            'transfer_name' => '01011111111',
            'gateway_code' => 'vodafone_cash:1',
            'status' => RechargeRequest::STATUS_PENDING,
        ]);

        RechargeRequest::query()->create([
            'user_id' => $otherUser->id,
            'amount_egp' => 500,
            'transfer_name' => '01099999999',
            'gateway_code' => 'vodafone_cash:1',
            'status' => RechargeRequest::STATUS_APPROVED,
        ]);

        $second = RechargeRequest::query()->create([
            'user_id' => $user->id,
            'amount_egp' => 250,
            'transfer_name' => '01022222222',
            'gateway_code' => 'instapay:2',
            'status' => RechargeRequest::STATUS_APPROVED,
        ]);

        Sanctum::actingAs($user);

        $response = $this->getJson('/api/recharges')
            ->assertOk()
            ->assertJsonCount(2, 'data');

        $ids = array_column($response->json('data'), 'id');
        $this->assertSame([$second->id, $first->id], $ids);

        foreach ($response->json('data') as $row) {
            $this->assertNotSame('01099999999', $row['transfer_name']);
        }
    }

    public function test_payment_gateways_index_returns_only_active_public_fields_and_omits_webhook_secret(): void
    {
        $vodafone = PaymentGateway::factory()->vodafoneCash()->create([
            'name' => 'Vodafone Cash Main',
            'is_active' => true,
            'webhook_secret' => 'super-secret-vf-123',
            'phone' => '01012345678',
            'account_holder' => 'MUQTAREN Tech',
            'notes' => 'Transfer exact EGP amount.',
        ]);

        $instapay = PaymentGateway::factory()->instapayBanqueMisr()->create([
            'name' => 'InstaPay Banque Misr',
            'is_active' => true,
            'webhook_secret' => 'super-secret-ip-456',
            'phone' => null,
            'instapay_username' => 'muqtaren@instapay',
            'account_holder' => 'MUQTAREN Digital',
            'account_identifier' => 'IPN-9988',
            'notes' => 'Use InstaPay handle.',
        ]);

        PaymentGateway::factory()->vodafoneCash()->create([
            'name' => 'Inactive Gateway',
            'is_active' => false,
            'webhook_secret' => 'inactive-secret',
            'phone' => '01055555555',
        ]);

        $user = User::factory()->create();
        Sanctum::actingAs($user);

        $response = $this->getJson('/api/payment-gateways')
            ->assertOk()
            ->assertJsonCount(2, 'data');

        $data = $response->json('data');
        $this->assertSame($vodafone->id, $data[0]['id']);
        $this->assertSame("vodafone_cash:{$vodafone->id}", $data[0]['gateway_code']);
        $this->assertSame('01012345678', $data[0]['phone']);
        $this->assertSame('MUQTAREN Tech', $data[0]['account_holder']);
        $this->assertArrayNotHasKey('webhook_secret', $data[0]);

        $this->assertSame($instapay->id, $data[1]['id']);
        $this->assertSame("instapay:{$instapay->id}", $data[1]['gateway_code']);
        $this->assertSame('muqtaren@instapay', $data[1]['instapay_username']);
        $this->assertSame('banque_misr', $data[1]['bank_type']);
        $this->assertArrayNotHasKey('webhook_secret', $data[1]);

        $rawContent = $response->getContent();
        $this->assertIsString($rawContent);
        $this->assertStringNotContainsString('super-secret-vf-123', $rawContent);
        $this->assertStringNotContainsString('super-secret-ip-456', $rawContent);
        $this->assertStringNotContainsString('webhook_secret', $rawContent);
    }
}
