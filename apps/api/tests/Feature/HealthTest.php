<?php

namespace Tests\Feature;

use Tests\TestCase;

class HealthTest extends TestCase
{
    public function test_api_health_returns_ok_json(): void
    {
        $response = $this->getJson('/api/health');

        $response->assertOk()
            ->assertExactJson([
                'status' => 'ok',
                'service' => 'muqtaren-vpn',
            ]);
    }

    public function test_framework_up_endpoint_returns_ok(): void
    {
        $this->get('/up')->assertOk();
    }
}
