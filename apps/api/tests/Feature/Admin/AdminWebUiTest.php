<?php

namespace Tests\Feature\Admin;

use App\Models\Package;
use App\Models\RechargeRequest;
use App\Models\SmsLog;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AdminWebUiTest extends TestCase
{
    public function test_public_portal_renders_muqtaren_surface_and_smooth_cursor(): void
    {
        $this->get('/')
            ->assertOk()
            ->assertSee('مُقْتَرِن', false)
            ->assertSee('/admin', false)
            ->assertSee('/css/smooth-cursor.css', false)
            ->assertSee('/js/smooth-cursor.js', false);
    }

    public function test_admin_login_page_is_public(): void
    {
        $this->get('/admin/login')
            ->assertOk()
            ->assertSee('دخول لوحة الإدارة', false)
            ->assertSee('مُقْتَرِن', false)
            ->assertSee('/css/smooth-cursor.css', false)
            ->assertSee('/js/smooth-cursor.js', false);
    }

    public function test_guest_is_redirected_from_admin_dashboard_to_login(): void
    {
        $this->get('/admin')
            ->assertRedirect(route('admin.login'));
    }

    public function test_non_admin_cannot_login_to_web_admin(): void
    {
        User::factory()->create([
            'username' => 'regular',
            'password' => Hash::make('password'),
            'is_admin' => false,
        ]);

        $this->from(route('admin.login'))
            ->post('/admin/login', [
                'username' => 'regular',
                'password' => 'password',
            ])
            ->assertRedirect(route('admin.login'))
            ->assertSessionHasErrors('username');

        $this->assertGuest();
    }

    public function test_admin_can_login_and_view_dashboard(): void
    {
        $admin = User::factory()->admin()->create([
            'username' => 'ops-admin',
            'password' => Hash::make('secret-pass'),
        ]);

        User::factory()->create([
            'last_panel_sync_error' => 'timeout talking to Marzban',
        ]);

        RechargeRequest::query()->create([
            'user_id' => $admin->id,
            'amount_egp' => 50,
            'transfer_name' => 'Ahmed',
            'gateway_code' => 'vodafone_cash',
            'status' => RechargeRequest::STATUS_PENDING,
        ]);

        SmsLog::query()->create([
            'channel' => SmsLog::CHANNEL_SMS_WEBHOOK,
            'content' => 'test sms',
            'status' => SmsLog::STATUS_SUCCESS,
            'sender' => 'VF-Cash',
        ]);

        $this->post('/admin/login', [
            'username' => 'ops-admin',
            'password' => 'secret-pass',
        ])->assertRedirect(route('admin.dashboard'));

        $this->get('/admin')
            ->assertOk()
            ->assertSee('لوحة التحكم')
            ->assertSee('شحن معلّق')
            ->assertSee('timeout talking to Marzban');
    }

    public function test_authenticated_non_admin_is_forbidden_on_admin_pages(): void
    {
        $user = User::factory()->create(['is_admin' => false]);

        $this->actingAs($user)
            ->get('/admin')
            ->assertForbidden();
    }

    public function test_admin_can_approve_recharge_from_web_ui(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();

        $recharge = RechargeRequest::query()->create([
            'user_id' => $customer->id,
            'amount_egp' => 100,
            'transfer_name' => 'Sara',
            'gateway_code' => 'instapay',
            'status' => RechargeRequest::STATUS_PENDING,
        ]);

        $this->actingAs($admin)
            ->post(route('admin.recharges.approve', $recharge))
            ->assertRedirect(route('admin.recharges.index'))
            ->assertSessionHas('success');

        $this->assertSame(RechargeRequest::STATUS_APPROVED, $recharge->fresh()->status);
    }

    public function test_admin_can_view_sms_logs_packages_accounts_and_panel_sync(): void
    {
        $admin = User::factory()->admin()->create();
        Package::factory()->create(['name' => 'Starter EG']);

        $this->actingAs($admin);

        $this->get('/admin/sms-logs')->assertOk()->assertSee('سجل الرسائل');
        $this->get('/admin/packages')->assertOk()->assertSee('Starter EG');
        $this->get('/admin/accounts')->assertOk()->assertSee($admin->username);
        $this->get('/admin/panel-sync')->assertOk()->assertSee('مزامنة');
    }

    public function test_admin_can_create_package_from_web_ui(): void
    {
        $admin = User::factory()->admin()->create();

        $payload = [
            'name' => 'Web Pack',
            'description' => 'from web',
            'traffic_quota_gb' => 20,
            'duration_days' => 30,
            'concurrent_connection_limit' => 2,
            'price_egp' => 75,
            'is_active' => '1',
            'profile_type' => 'vless',
            'profile_host' => 'vpn.example.com',
            'profile_port' => 443,
            'profile_security' => 'reality',
            'profile_sni' => 'www.example.com',
            'profile_alpn' => 'h2',
            'profile_fingerprint' => 'chrome',
            'profile_network' => 'tcp',
        ];

        $this->actingAs($admin)
            ->post(route('admin.packages.store'), $payload)
            ->assertRedirect(route('admin.packages.index'))
            ->assertSessionHas('success');

        $this->assertDatabaseHas('packages', [
            'name' => 'Web Pack',
            'price_egp' => 75,
            'profile_host' => 'vpn.example.com',
            'is_active' => 1,
        ]);
    }

    public function test_admin_can_update_and_delete_package_from_web_ui(): void
    {
        $admin = User::factory()->admin()->create();
        $package = Package::factory()->create(['name' => 'Old Name']);

        $this->actingAs($admin)
            ->get(route('admin.packages.edit', $package))
            ->assertOk()
            ->assertSee('Old Name');

        $this->actingAs($admin)
            ->put(route('admin.packages.update', $package), [
                'name' => 'Updated Name',
                'price_egp' => 120,
                'traffic_quota_gb' => 50,
                'duration_days' => 30,
                'concurrent_connection_limit' => 3,
                'profile_type' => 'vless',
                'profile_host' => 'edge.example.com',
                'profile_port' => 443,
                'profile_security' => 'reality',
                'profile_sni' => 'edge.example.com',
                'profile_network' => 'tcp',
            ])
            ->assertRedirect(route('admin.packages.index'))
            ->assertSessionHas('success');

        $this->assertDatabaseHas('packages', [
            'id' => $package->id,
            'name' => 'Updated Name',
            'is_active' => 0,
        ]);

        $this->actingAs($admin)
            ->delete(route('admin.packages.destroy', $package))
            ->assertRedirect(route('admin.packages.index'))
            ->assertSessionHas('success');

        $this->assertDatabaseMissing('packages', ['id' => $package->id]);
    }

    public function test_admin_can_reject_recharge_from_web_ui(): void
    {
        $admin = User::factory()->admin()->create();
        $customer = User::factory()->create();

        $recharge = RechargeRequest::query()->create([
            'user_id' => $customer->id,
            'amount_egp' => 70,
            'transfer_name' => 'Mona',
            'gateway_code' => 'vodafone_cash',
            'status' => RechargeRequest::STATUS_PENDING,
        ]);

        $this->actingAs($admin)
            ->post(route('admin.recharges.reject', $recharge), [
                'reason' => 'لم يتم استلام التحويل',
            ])
            ->assertRedirect(route('admin.recharges.index'))
            ->assertSessionHas('success');

        $this->assertSame(RechargeRequest::STATUS_REJECTED, $recharge->fresh()->status);
    }

    public function test_admin_logout_clears_session(): void
    {
        $admin = User::factory()->admin()->create();

        $this->actingAs($admin)
            ->post('/admin/logout')
            ->assertRedirect(route('admin.login'));

        $this->assertGuest();
    }
}
