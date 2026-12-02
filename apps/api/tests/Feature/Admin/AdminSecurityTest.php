<?php

namespace Tests\Feature\Admin;

use App\Models\Package;
use App\Models\RechargeRequest;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AdminSecurityTest extends TestCase
{
    public function test_admin_api_login_rate_limits_and_does_not_leak_privilege_status(): void
    {
        User::factory()->admin()->create([
            'username' => 'rate-admin',
            'password' => Hash::make('correct-password'),
        ]);

        for ($i = 0; $i < 5; $i++) {
            $this->postJson('/api/admin/auth/login', [
                'username' => 'rate-admin',
                'password' => 'wrong-password',
            ])->assertUnprocessable();
        }

        $this->postJson('/api/admin/auth/login', [
            'username' => 'rate-admin',
            'password' => 'wrong-password',
        ])->assertStatus(429);
    }

    public function test_api_responses_send_strict_security_and_admin_no_store_headers(): void
    {
        $admin = User::factory()->admin()->create();
        $token = $admin->createToken('admin-api', ['admin'])->plainTextToken;

        $this->get('/')
            ->assertOk()
            ->assertHeader('X-Frame-Options', 'DENY')
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

        $dashResponse = $this->withToken($token)->getJson('/api/admin/dashboard');
        $dashResponse->assertOk()
            ->assertHeader('X-Frame-Options', 'DENY')
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Robots-Tag', 'noindex, nofollow');

        $cacheControl = (string) $dashResponse->headers->get('Cache-Control');
        $this->assertStringContainsString('no-store', $cacheControl);
        $this->assertStringContainsString('private', $cacheControl);
    }

    public function test_user_is_admin_cannot_be_mass_assigned(): void
    {
        $user = User::query()->create([
            'username' => 'mass_assign_probe',
            'password' => 'Password123!',
            'is_admin' => true,
        ]);

        $this->assertFalse((bool) $user->fresh()->is_admin);
    }

    public function test_non_admin_is_forbidden_from_all_admin_api_endpoints(): void
    {
        $customer = User::factory()->create(['is_admin' => false]);
        $customerToken = $customer->createToken('customer-probe', ['admin'])->plainTextToken;
        $package = Package::factory()->create();
        $recharge = RechargeRequest::query()->create([
            'user_id' => $customer->id,
            'amount_egp' => 50,
            'transfer_name' => 'Ali',
            'gateway_code' => 'vodafone_cash',
            'status' => RechargeRequest::STATUS_PENDING,
        ]);

        $this->withToken($customerToken)->getJson('/api/admin/dashboard')->assertForbidden();
        $this->withToken($customerToken)->getJson('/api/admin/recharges')->assertForbidden();
        $this->withToken($customerToken)->postJson("/api/admin/recharges/{$recharge->id}/approve")->assertForbidden();
        $this->withToken($customerToken)->postJson("/api/admin/recharges/{$recharge->id}/reject", ['reason' => 'no'])->assertForbidden();
        $this->withToken($customerToken)->getJson('/api/admin/sms-logs')->assertForbidden();
        $this->withToken($customerToken)->getJson('/api/admin/packages')->assertForbidden();
        $this->withToken($customerToken)->postJson('/api/admin/packages', ['name' => 'Hack'])->assertForbidden();
        $this->withToken($customerToken)->putJson("/api/admin/packages/{$package->id}", ['name' => 'Hack'])->assertForbidden();
        $this->withToken($customerToken)->deleteJson("/api/admin/packages/{$package->id}")->assertForbidden();
        $this->withToken($customerToken)->getJson('/api/admin/releases')->assertForbidden();
        $this->withToken($customerToken)->getJson('/api/admin/accounts')->assertForbidden();
        $this->withToken($customerToken)->getJson('/api/admin/ops/panel-sync')->assertForbidden();
        $this->withToken($customerToken)->getJson('/api/admin/ops/sms-bridge')->assertForbidden();
    }

    public function test_accounts_search_escapes_sql_like_wildcards(): void
    {
        $admin = User::factory()->admin()->create(['username' => 'ops_admin']);
        $token = $admin->createToken('admin-api', ['admin'])->plainTextToken;

        User::factory()->create(['username' => 'normal_user']);
        User::factory()->create(['username' => 'literal_100%_user']);

        $this->withToken($token)
            ->getJson('/api/admin/accounts?q=100%')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.username', 'literal_100%_user');
    }
}
