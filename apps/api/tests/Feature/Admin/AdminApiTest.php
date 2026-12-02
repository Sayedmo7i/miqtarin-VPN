<?php

namespace Tests\Feature\Admin;

use App\Models\Entitlement;
use App\Models\Package;
use App\Models\PaymentGateway;
use App\Models\RechargeRequest;
use App\Models\SmsLog;
use App\Models\User;
use App\Services\WalletService;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\PersonalAccessToken;
use Tests\TestCase;

class AdminApiTest extends TestCase
{
    public function test_admin_login_succeeds_and_issues_token_with_admin_ability(): void
    {
        $admin = User::factory()->admin()->create([
            'username' => 'ops_admin',
            'password' => Hash::make('AdminPass123!'),
        ]);

        $response = $this->postJson('/api/admin/auth/login', [
            'username' => 'ops_admin',
            'password' => 'AdminPass123!',
        ]);

        $response->assertOk()
            ->assertJsonPath('user.id', $admin->id)
            ->assertJsonPath('user.username', 'ops_admin')
            ->assertJsonPath('user.is_admin', true)
            ->assertJsonStructure(['token'])
            ->assertJsonMissing(['password']);

        $token = $response->json('token');
        $accessToken = PersonalAccessToken::findToken($token);
        $this->assertNotNull($accessToken);
        $this->assertSame(['admin'], $accessToken->abilities);
    }

    public function test_admin_login_rejects_bad_credentials_with_validation_error(): void
    {
        User::factory()->admin()->create([
            'username' => 'ops_admin',
            'password' => Hash::make('AdminPass123!'),
        ]);

        $this->postJson('/api/admin/auth/login', [
            'username' => 'ops_admin',
            'password' => 'wrong-password',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['username']);

        $this->postJson('/api/admin/auth/login', [
            'username' => 'nonexistent_admin',
            'password' => 'any-password',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['username']);

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_admin_login_returns_403_for_non_admin_user_and_issues_no_token(): void
    {
        User::factory()->create([
            'username' => 'regular_customer',
            'password' => Hash::make('CustomerPass123!'),
            'is_admin' => false,
        ]);

        $this->postJson('/api/admin/auth/login', [
            'username' => 'regular_customer',
            'password' => 'CustomerPass123!',
        ])
            ->assertForbidden()
            ->assertJsonMissingPath('token');

        $this->assertDatabaseCount('personal_access_tokens', 0);
    }

    public function test_admin_api_login_is_rate_limited_after_five_attempts(): void
    {
        User::factory()->admin()->create([
            'username' => 'rate_api_admin',
            'password' => Hash::make('AdminPass123!'),
        ]);

        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/admin/auth/login', [
                'username' => 'rate_api_admin',
                'password' => 'wrong-password',
            ])->assertUnprocessable();
        }

        $this->postJson('/api/admin/auth/login', [
            'username' => 'rate_api_admin',
            'password' => 'wrong-password',
        ])->assertStatus(429);
    }

    public function test_admin_logout_revokes_current_token(): void
    {
        $admin = User::factory()->admin()->create();
        $token = $admin->createToken('admin-api', ['admin'])->plainTextToken;

        $this->withToken($token)
            ->postJson('/api/admin/auth/logout')
            ->assertOk();

        $this->assertDatabaseCount('personal_access_tokens', 0);

        $this->app['auth']->forgetGuards();

        $this->withToken($token)
            ->getJson('/api/admin/dashboard')
            ->assertUnauthorized();
    }

    public function test_customer_token_is_rejected_by_abilities_admin_even_for_admin_user(): void
    {
        $customer = User::factory()->create([
            'username' => 'cust_one',
            'password' => Hash::make('Secret123!'),
        ]);

        $customerLogin = $this->postJson('/api/login', [
            'username' => 'cust_one',
            'password' => 'Secret123!',
        ])->assertOk();

        $customerToken = $customerLogin->json('token');

        $this->withToken($customerToken)->getJson('/api/me')->assertOk();
        $this->withToken($customerToken)->getJson('/api/admin/dashboard')->assertForbidden();
        $this->withToken($customerToken)->getJson('/api/admin/accounts')->assertForbidden();
        $this->withToken($customerToken)->getJson('/api/admin/packages')->assertForbidden();
        $this->withToken($customerToken)->postJson('/api/admin/auth/logout')->assertForbidden();

        $admin = User::factory()->admin()->create([
            'username' => 'admin_via_customer_login',
            'password' => Hash::make('AdminPass123!'),
        ]);

        $customerScopedLogin = $this->postJson('/api/login', [
            'username' => 'admin_via_customer_login',
            'password' => 'AdminPass123!',
        ])->assertOk();

        $customerScopedToken = $customerScopedLogin->json('token');

        $this->withToken($customerScopedToken)->getJson('/api/admin/dashboard')->assertForbidden();
        $this->withToken($customerScopedToken)->getJson('/api/admin/accounts')->assertForbidden();
        $this->withToken($customerScopedToken)->getJson('/api/admin/packages')->assertForbidden();
        $this->withToken($customerScopedToken)->postJson('/api/admin/auth/logout')->assertForbidden();
    }

    public function test_admin_dashboard_returns_json_parity_with_web_dashboard(): void
    {
        Carbon::setTestNow('2026-06-15 12:00:00');

        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create([
            'username' => 'sync_fail_user',
            'marzban_username' => 'mq_sync_fail',
            'last_panel_synced_at' => now()->subHour(),
            'last_panel_sync_error' => 'Marzban timeout',
        ]);

        $package = Package::factory()->create();
        Entitlement::query()->create([
            'user_id' => $customer->id,
            'package_id' => $package->id,
            'status' => Entitlement::STATUS_ACTIVE,
            'starts_at' => now()->subDay(),
            'ends_at' => now()->addDays(29),
            'duration_days' => 30,
            'traffic_quota_gb' => 100,
            'traffic_used_gb' => 0,
            'traffic_exhausted' => false,
        ]);

        $gateway = PaymentGateway::factory()->vodafoneCash()->create();
        $pending = RechargeRequest::query()->create([
            'user_id' => $customer->id,
            'amount_egp' => 150,
            'transfer_name' => '01012345678',
            'gateway_code' => $gateway->gatewayCode(),
            'status' => RechargeRequest::STATUS_PENDING,
        ]);
        RechargeRequest::query()->create([
            'user_id' => $customer->id,
            'amount_egp' => 200,
            'transfer_name' => '01099990000',
            'gateway_code' => $gateway->gatewayCode(),
            'status' => RechargeRequest::STATUS_APPROVED,
            'payment_intent_id' => 'ref-approved-1',
            'processed_at' => now(),
        ]);

        SmsLog::query()->create([
            'channel' => SmsLog::CHANNEL_SMS_WEBHOOK,
            'sender' => 'VF-Cash',
            'content' => 'Received 150 EGP',
            'status' => SmsLog::STATUS_SUCCESS,
        ]);
        SmsLog::query()->create([
            'channel' => SmsLog::CHANNEL_SMS_WEBHOOK,
            'sender' => 'InstaPay',
            'content' => 'Unmatched SMS',
            'status' => SmsLog::STATUS_FAILED,
        ]);

        $token = $admin->createToken('admin-api', ['admin'])->plainTextToken;

        $this->withToken($token)
            ->getJson('/api/admin/dashboard')
            ->assertOk()
            ->assertJsonPath('data.pending_count', 1)
            ->assertJsonPath('data.panel_error_count', 1)
            ->assertJsonPath('data.active_entitlements_count', 1)
            ->assertJsonPath('data.sms_ops.success_last_24h', 1)
            ->assertJsonPath('data.sms_ops.failures.last_24h', 1)
            ->assertJsonPath('data.sms_ops.failures.total', 1)
            ->assertJsonCount(1, 'data.pending_recharges')
            ->assertJsonPath('data.pending_recharges.0.id', $pending->id)
            ->assertJsonPath('data.pending_recharges.0.username', 'sync_fail_user')
            ->assertJsonCount(2, 'data.recent_sms')
            ->assertJsonCount(1, 'data.panel_sync_errors')
            ->assertJsonPath('data.panel_sync_errors.0.id', $customer->id)
            ->assertJsonPath('data.panel_sync_errors.0.marzban_username', 'mq_sync_fail')
            ->assertJsonPath('data.panel_sync_errors.0.last_panel_sync_error', 'Marzban timeout');

        Carbon::setTestNow();
    }

    public function test_admin_accounts_returns_paginated_accounts_with_wallet_verification_and_entitlement_counts(): void
    {
        $admin = User::factory()->admin()->create(['username' => 'ops_admin']);
        $customer = User::factory()->create([
            'username' => 'ali_vpn',
            'email' => 'ali@example.com',
            'email_verified_at' => now(),
            'phone' => '+201012345678',
            'phone_verified_at' => now(),
            'marzban_username' => 'mq_ali',
        ]);
        app(WalletService::class)->credit($customer, 250, 'test:credit');

        $package = Package::factory()->create();
        Entitlement::query()->create([
            'user_id' => $customer->id,
            'package_id' => $package->id,
            'status' => Entitlement::STATUS_ACTIVE,
            'starts_at' => now()->subDay(),
            'ends_at' => now()->addDays(29),
            'duration_days' => 30,
            'traffic_quota_gb' => 100,
            'traffic_used_gb' => 0,
            'traffic_exhausted' => false,
        ]);
        Entitlement::query()->create([
            'user_id' => $customer->id,
            'package_id' => $package->id,
            'status' => Entitlement::STATUS_QUEUED,
            'duration_days' => 30,
            'traffic_quota_gb' => 100,
            'traffic_used_gb' => 0,
            'traffic_exhausted' => false,
            'queue_position' => 1,
        ]);
        Entitlement::query()->create([
            'user_id' => $customer->id,
            'package_id' => $package->id,
            'status' => Entitlement::STATUS_QUEUED,
            'duration_days' => 30,
            'traffic_quota_gb' => 100,
            'traffic_used_gb' => 0,
            'traffic_exhausted' => false,
            'queue_position' => 2,
        ]);

        User::factory()->create(['username' => 'normal_user']);
        User::factory()->create(['username' => 'literal_100%_user']);
        User::factory()->count(42)->create();

        $token = $admin->createToken('admin-api', ['admin'])->plainTextToken;

        $searchResponse = $this->withToken($token)
            ->getJson('/api/admin/accounts?q=ali_vpn')
            ->assertOk();

        $searchResponse->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.id', $customer->id)
            ->assertJsonPath('data.0.username', 'ali_vpn')
            ->assertJsonPath('data.0.email', 'ali@example.com')
            ->assertJsonPath('data.0.email_verified', true)
            ->assertJsonPath('data.0.phone', '+201012345678')
            ->assertJsonPath('data.0.phone_verified', true)
            ->assertJsonPath('data.0.wallet_balance_egp', 250)
            ->assertJsonPath('data.0.active_entitlements_count', 1)
            ->assertJsonPath('data.0.queued_entitlements_count', 2)
            ->assertJsonPath('data.0.is_admin', false);

        $wildcardResponse = $this->withToken($token)
            ->getJson('/api/admin/accounts?q=100%')
            ->assertOk();

        $wildcardResponse->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.username', 'literal_100%_user');

        $paginated = $this->withToken($token)
            ->getJson('/api/admin/accounts')
            ->assertOk();

        $paginated->assertJsonCount(40, 'data')
            ->assertJsonPath('meta.per_page', 40)
            ->assertJsonPath('meta.total', 46);
    }

    public function test_cors_allows_configured_frontend_and_admin_origins_without_wildcard(): void
    {
        $this->assertNotContains('*', config('cors.allowed_origins'));
        $this->assertTrue(config('cors.supports_credentials'));

        $this->withHeaders(['Origin' => 'https://vpn.muqtaren.com'])
            ->getJson('/api/health')
            ->assertOk()
            ->assertHeader('Access-Control-Allow-Origin', 'https://vpn.muqtaren.com')
            ->assertHeader('Access-Control-Allow-Credentials', 'true');

        $this->withHeaders([
            'Origin' => 'https://admin.vpn.muqtaren.com',
            'Access-Control-Request-Method' => 'POST',
            'Access-Control-Request-Headers' => 'Authorization, Content-Type',
        ])
            ->options('/api/admin/auth/login')
            ->assertNoContent()
            ->assertHeader('Access-Control-Allow-Origin', 'https://admin.vpn.muqtaren.com')
            ->assertHeader('Access-Control-Allow-Credentials', 'true');

        $disallowed = $this->withHeaders(['Origin' => 'https://evil.example.com'])
            ->getJson('/api/health')
            ->assertOk();

        $this->assertNull($disallowed->headers->get('Access-Control-Allow-Origin'));
    }
}
