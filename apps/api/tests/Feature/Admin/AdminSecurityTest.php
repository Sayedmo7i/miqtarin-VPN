<?php

namespace Tests\Feature\Admin;

use App\Models\Package;
use App\Models\RechargeRequest;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AdminSecurityTest extends TestCase
{
    public function test_admin_login_is_rate_limited_after_five_attempts(): void
    {
        User::factory()->admin()->create([
            'username' => 'rate-admin',
            'password' => Hash::make('correct-password'),
        ]);

        for ($i = 0; $i < 5; $i++) {
            $this->from(route('admin.login'))
                ->post('/admin/login', [
                    'username' => 'rate-admin',
                    'password' => 'wrong-password',
                ])
                ->assertRedirect(route('admin.login'));
        }

        $this->from(route('admin.login'))
            ->post('/admin/login', [
                'username' => 'rate-admin',
                'password' => 'wrong-password',
            ])
            ->assertStatus(429);
    }

    public function test_admin_login_does_not_enumerate_non_admin_vs_bad_password(): void
    {
        User::factory()->create([
            'username' => 'customer-user',
            'password' => Hash::make('customer-pass'),
            'is_admin' => false,
        ]);

        $wrongPasswordResponse = $this->from(route('admin.login'))
            ->post('/admin/login', [
                'username' => 'customer-user',
                'password' => 'wrong-pass',
            ]);

        $wrongPasswordResponse->assertSessionHasErrors('username');
        $wrongBag = app('session.store')->get('errors');
        $wrongErrors = is_array($wrongBag)
            ? ($wrongBag['default']['username'] ?? [])
            : $wrongBag->getBag('default')->get('username');

        $nonAdminValidPasswordResponse = $this->from(route('admin.login'))
            ->post('/admin/login', [
                'username' => 'customer-user',
                'password' => 'customer-pass',
            ]);

        $nonAdminValidPasswordResponse->assertSessionHasErrors('username');
        $nonAdminBag = app('session.store')->get('errors');
        $nonAdminErrors = is_array($nonAdminBag)
            ? ($nonAdminBag['default']['username'] ?? [])
            : $nonAdminBag->getBag('default')->get('username');

        $this->assertNotEmpty($wrongErrors);
        $this->assertSame($wrongErrors, $nonAdminErrors);
        $this->assertGuest();
    }

    public function test_admin_and_portal_pages_send_strict_security_and_no_store_headers(): void
    {
        $admin = User::factory()->admin()->create();

        $portalResponse = $this->get('/');
        $portalResponse->assertOk()
            ->assertHeader('X-Frame-Options', 'DENY')
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
            ->assertHeader('Cross-Origin-Opener-Policy', 'same-origin');

        $portalCsp = (string) $portalResponse->headers->get('Content-Security-Policy');
        $this->assertStringContainsString("script-src 'self'", $portalCsp);
        $this->assertStringContainsString("style-src 'self'", $portalCsp);
        $this->assertStringContainsString("frame-ancestors 'none'", $portalCsp);
        $this->assertStringNotContainsString("'unsafe-inline'", $portalCsp);

        $loginResponse = $this->get('/admin/login');
        $loginResponse->assertOk()
            ->assertHeader('X-Frame-Options', 'DENY')
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
            ->assertHeader('X-Robots-Tag', 'noindex, nofollow');

        $csp = (string) $loginResponse->headers->get('Content-Security-Policy');
        $this->assertStringContainsString("script-src 'self'", $csp);
        $this->assertStringContainsString("style-src 'self'", $csp);
        $this->assertStringContainsString("frame-ancestors 'none'", $csp);
        $this->assertStringNotContainsString("'unsafe-inline'", $csp);

        $dashResponse = $this->actingAs($admin)->get('/admin');
        $dashResponse->assertOk()
            ->assertHeader('X-Frame-Options', 'DENY')
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Robots-Tag', 'noindex, nofollow');

        $cacheControl = (string) $dashResponse->headers->get('Cache-Control');
        $this->assertStringContainsString('no-store', $cacheControl);
        $this->assertStringContainsString('private', $cacheControl);
    }

    public function test_admin_and_portal_pages_contain_no_inline_scripts_styles_or_event_handlers(): void
    {
        $admin = User::factory()->admin()->create();
        $package = Package::factory()->create();

        $pages = [
            $this->get('/'),
            $this->get('/admin/login'),
        ];

        $this->actingAs($admin);

        foreach ([
            '/admin',
            '/admin/recharges',
            '/admin/sms-logs',
            '/admin/packages',
            '/admin/packages/create',
            route('admin.packages.edit', $package),
            '/admin/accounts',
            '/admin/panel-sync',
        ] as $url) {
            $pages[] = $this->get($url);
        }

        foreach ($pages as $response) {
            $response->assertOk();
            $html = (string) $response->getContent();
            $this->assertDoesNotMatchRegularExpression('/<script(?![^>]*\bsrc=)/i', $html);
            $this->assertDoesNotMatchRegularExpression('/\sstyle="/i', $html);
            $this->assertDoesNotMatchRegularExpression('/\son(?:click|error|submit|load|change)=/i', $html);
        }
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

    public function test_non_admin_is_forbidden_from_all_admin_mutations_and_pages(): void
    {
        $customer = User::factory()->create(['is_admin' => false]);
        $package = Package::factory()->create();
        $recharge = RechargeRequest::query()->create([
            'user_id' => $customer->id,
            'amount_egp' => 50,
            'transfer_name' => 'Ali',
            'gateway_code' => 'vodafone_cash',
            'status' => RechargeRequest::STATUS_PENDING,
        ]);

        $this->actingAs($customer);

        $this->get('/admin/recharges')->assertForbidden();
        $this->post(route('admin.recharges.approve', $recharge))->assertForbidden();
        $this->post(route('admin.recharges.reject', $recharge), ['reason' => 'no'])->assertForbidden();
        $this->get('/admin/sms-logs')->assertForbidden();
        $this->get('/admin/packages')->assertForbidden();
        $this->post(route('admin.packages.store'), ['name' => 'Hack'])->assertForbidden();
        $this->put(route('admin.packages.update', $package), ['name' => 'Hack'])->assertForbidden();
        $this->delete(route('admin.packages.destroy', $package))->assertForbidden();
        $this->get('/admin/accounts')->assertForbidden();
        $this->get('/admin/panel-sync')->assertForbidden();
    }

    public function test_accounts_search_escapes_sql_like_wildcards_and_uses_custom_pagination(): void
    {
        $admin = User::factory()->admin()->create(['username' => 'ops_admin']);
        User::factory()->create(['username' => 'normal_user']);
        User::factory()->create(['username' => 'literal_100%_user']);
        User::factory()->count(42)->create();

        $this->actingAs($admin)
            ->get('/admin/accounts?q=100%')
            ->assertOk()
            ->assertSee('literal_100%_user')
            ->assertDontSee('normal_user');

        $this->actingAs($admin)
            ->get('/admin/accounts')
            ->assertOk()
            ->assertSee('mq-pagination')
            ->assertDontSee('relative z-0 inline-flex');
    }
}
