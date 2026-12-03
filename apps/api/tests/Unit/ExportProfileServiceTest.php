<?php

namespace Tests\Unit;

use App\Models\Entitlement;
use App\Models\Package;
use App\Models\User;
use App\Services\ExportProfileService;
use Tests\TestCase;

class ExportProfileServiceTest extends TestCase
{
    public function test_stable_uuid_when_marzban_uuid_missing(): void
    {
        $service = app(ExportProfileService::class);
        $user = User::factory()->make(['id' => 42, 'marzban_vless_uuid' => null]);
        $entitlement = Entitlement::factory()->make([
            'id' => 7,
            'user_id' => 42,
        ]);

        $first = $service->resolveClientUuid($user, $entitlement);
        $second = $service->resolveClientUuid($user, $entitlement);

        $this->assertSame($first, $second);
        $this->assertMatchesRegularExpression(
            '/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/',
            $first,
        );
    }

    public function test_build_vless_uri_includes_optional_fields(): void
    {
        $service = app(ExportProfileService::class);
        $package = Package::factory()->make([
            'profile_host' => 'vpn.example.com',
            'profile_port' => 443,
            'profile_security' => 'tls',
            'profile_sni' => 'cdn.example.com',
            'profile_fingerprint' => 'firefox',
            'profile_alpn' => 'h2,http/1.1',
            'profile_network' => 'tcp',
            'profile_allow_insecure' => true,
        ]);

        $uri = $service->buildVlessUri(
            $package,
            'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee',
            'Test PKG',
        );

        $this->assertSame(
            'vless://aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee@vpn.example.com:443?'
            .'encryption=none&security=tls&type=tcp&sni=cdn.example.com&fp=firefox&alpn=h2%2Chttp%2F1.1&allowInsecure=1#Test%20PKG',
            $uri,
        );
    }
}
