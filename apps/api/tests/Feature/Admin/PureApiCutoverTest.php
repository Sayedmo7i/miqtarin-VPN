<?php

namespace Tests\Feature\Admin;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class PureApiCutoverTest extends TestCase
{
    public function test_root_returns_pure_api_json_status(): void
    {
        $response = $this->get('/');

        $response->assertOk()
            ->assertExactJson([
                'status' => 'ok',
                'service' => 'muqtaren-vpn',
                'mode' => 'pure-api',
            ]);

        $this->assertStringContainsString(
            'application/json',
            strtolower((string) $response->headers->get('Content-Type')),
        );
    }

    public function test_health_endpoints_remain_available(): void
    {
        $this->get('/up')->assertOk();

        $this->getJson('/api/health')
            ->assertOk()
            ->assertExactJson([
                'status' => 'ok',
                'service' => 'muqtaren-vpn',
            ]);
    }

    public function test_retired_blade_and_web_admin_routes_return_404(): void
    {
        $admin = User::factory()->admin()->create();

        $this->get('/admin')->assertNotFound();
        $this->get('/admin/login')->assertNotFound();
        $this->post('/admin/login', ['username' => 'x', 'password' => 'y'])->assertNotFound();
        $this->post('/admin/logout')->assertNotFound();
        $this->get('/admin/recharges')->assertNotFound();
        $this->get('/admin/sms-logs')->assertNotFound();
        $this->get('/admin/packages')->assertNotFound();
        $this->get('/admin/packages/create')->assertNotFound();
        $this->get('/admin/accounts')->assertNotFound();
        $this->get('/admin/panel-sync')->assertNotFound();

        $this->actingAs($admin)->get('/admin')->assertNotFound();
        $this->actingAs($admin)->get('/admin/recharges')->assertNotFound();
    }

    public function test_unauthenticated_api_requests_without_json_accept_return_401_json(): void
    {
        $this->get('/api/me')
            ->assertUnauthorized()
            ->assertExactJson(['message' => 'Unauthenticated.']);

        $this->get('/api/admin/dashboard')
            ->assertUnauthorized()
            ->assertExactJson(['message' => 'Unauthenticated.']);
    }

    public function test_admin_api_auth_and_endpoints_remain_operational(): void
    {
        User::factory()->admin()->create([
            'username' => 'cutover-admin',
            'password' => Hash::make('AdminPass123!'),
        ]);

        $login = $this->postJson('/api/admin/auth/login', [
            'username' => 'cutover-admin',
            'password' => 'AdminPass123!',
        ])->assertOk();

        $token = (string) $login->json('token');

        $this->withToken($token)->getJson('/api/admin/dashboard')->assertOk();
        $this->withToken($token)->getJson('/api/admin/recharges')->assertOk();
        $this->withToken($token)->getJson('/api/admin/sms-logs')->assertOk();
        $this->withToken($token)->getJson('/api/admin/packages')->assertOk();
        $this->withToken($token)->getJson('/api/admin/releases')->assertOk();
        $this->withToken($token)->getJson('/api/admin/accounts')->assertOk();
        $this->withToken($token)->getJson('/api/admin/ops/panel-sync')->assertOk();
    }
}
