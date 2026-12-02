<?php

namespace Tests\Feature\Admin;

use App\Models\AppRelease;
use App\Models\User;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminAppReleaseCrudTest extends TestCase
{
    private const VALID_SHA256 = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';

    /**
     * @return array<string, mixed>
     */
    private function validAndroidPayload(): array
    {
        return [
            'platform' => 'android',
            'version' => '1.4.0',
            'download_url' => 'https://cdn.muqtaren.com/releases/muqtaren-1.4.0.apk',
            'mirror_url' => 'https://github.com/Sayedmo7i/miqtarin-VPN/releases/download/v1.4.0/muqtaren-1.4.0.apk',
            'sha256' => self::VALID_SHA256,
            'file_size_bytes' => 28450120,
            'release_notes' => 'Faster WireGuard/VLESS handshake and Arabic RTL fixes.',
            'is_active' => true,
            'published_at' => '2026-12-01T12:00:00Z',
        ];
    }

    public function test_unauthenticated_requests_to_admin_releases_are_rejected(): void
    {
        $this->getJson('/api/admin/releases')->assertUnauthorized();
        $this->postJson('/api/admin/releases', $this->validAndroidPayload())->assertUnauthorized();
    }

    public function test_non_admin_cannot_manage_app_releases(): void
    {
        $customer = User::factory()->create(['is_admin' => false]);
        $release = AppRelease::factory()->create();
        Sanctum::actingAs($customer);

        $this->getJson('/api/admin/releases')->assertForbidden();
        $this->postJson('/api/admin/releases', $this->validAndroidPayload())->assertForbidden();
        $this->getJson("/api/admin/releases/{$release->id}")->assertForbidden();
        $this->putJson("/api/admin/releases/{$release->id}", ['version' => '9.9.9'])->assertForbidden();
        $this->deleteJson("/api/admin/releases/{$release->id}")->assertForbidden();
    }

    public function test_admin_can_crud_app_releases(): void
    {
        $admin = User::factory()->admin()->create();
        Sanctum::actingAs($admin, ['admin']);

        $create = $this->postJson('/api/admin/releases', $this->validAndroidPayload());
        $create->assertCreated()
            ->assertJsonPath('data.platform', 'android')
            ->assertJsonPath('data.version', '1.4.0')
            ->assertJsonPath('data.sha256', self::VALID_SHA256)
            ->assertJsonPath('data.is_active', true);

        $id = $create->json('data.id');

        $iosCreate = $this->postJson('/api/admin/releases', [
            'platform' => 'ios_guide',
            'version' => '2026.12',
            'download_url' => 'https://apps.apple.com/app/v2raytun/id6476628951',
            'mirror_url' => null,
            'sha256' => null,
            'file_size_bytes' => null,
            'release_notes' => 'Install v2raytun and import Export Profile.',
            'is_active' => true,
        ]);
        $iosCreate->assertCreated()
            ->assertJsonPath('data.platform', 'ios_guide')
            ->assertJsonPath('data.sha256', null);

        $this->getJson('/api/admin/releases')
            ->assertOk()
            ->assertJsonCount(2, 'data');

        $this->getJson("/api/admin/releases/{$id}")
            ->assertOk()
            ->assertJsonPath('data.download_url', 'https://cdn.muqtaren.com/releases/muqtaren-1.4.0.apk');

        $this->putJson("/api/admin/releases/{$id}", [
            'version' => '1.4.1',
            'is_active' => false,
            'release_notes' => 'Hotfix release',
        ])
            ->assertOk()
            ->assertJsonPath('data.version', '1.4.1')
            ->assertJsonPath('data.is_active', false)
            ->assertJsonPath('data.sha256', self::VALID_SHA256);

        $this->deleteJson("/api/admin/releases/{$id}")->assertNoContent();
        $this->assertDatabaseMissing('app_releases', ['id' => $id]);
    }

    public function test_admin_release_validation_rejects_non_https_urls(): void
    {
        $admin = User::factory()->admin()->create();
        Sanctum::actingAs($admin, ['admin']);

        foreach ([
            'http://cdn.muqtaren.com/app.apk',
            'ftp://cdn.muqtaren.com/app.apk',
            'javascript:alert(1)',
            'not-a-url',
        ] as $invalidUrl) {
            $payload = $this->validAndroidPayload();
            $payload['download_url'] = $invalidUrl;

            $this->postJson('/api/admin/releases', $payload)
                ->assertUnprocessable()
                ->assertJsonValidationErrors(['download_url']);
        }

        $mirrorPayload = $this->validAndroidPayload();
        $mirrorPayload['mirror_url'] = 'http://mirror.muqtaren.com/app.apk';

        $this->postJson('/api/admin/releases', $mirrorPayload)
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['mirror_url']);
    }

    public function test_admin_release_validation_enforces_sha256_for_binary_platforms(): void
    {
        $admin = User::factory()->admin()->create();
        Sanctum::actingAs($admin, ['admin']);

        // Missing sha256 for android
        $missingSha = $this->validAndroidPayload();
        unset($missingSha['sha256']);
        $this->postJson('/api/admin/releases', $missingSha)
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['sha256']);

        // Null sha256 for windows
        $windowsNullSha = $this->validAndroidPayload();
        $windowsNullSha['platform'] = 'windows';
        $windowsNullSha['sha256'] = null;
        $this->postJson('/api/admin/releases', $windowsNullSha)
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['sha256']);

        // Invalid sha256 formats (short, long, non-hex)
        foreach ([
            str_repeat('a', 63),
            str_repeat('a', 65),
            str_repeat('g', 64),
        ] as $badSha) {
            $badPayload = $this->validAndroidPayload();
            $badPayload['sha256'] = $badSha;
            $this->postJson('/api/admin/releases', $badPayload)
                ->assertUnprocessable()
                ->assertJsonValidationErrors(['sha256']);
        }

        // Uppercase 64-hex is valid
        $upperSha = $this->validAndroidPayload();
        $upperSha['sha256'] = strtoupper(self::VALID_SHA256);
        $this->postJson('/api/admin/releases', $upperSha)->assertCreated();

        // Invalid sha256 on ios_guide when non-null is rejected
        $iosBadSha = [
            'platform' => 'ios_guide',
            'version' => '2026.12',
            'download_url' => 'https://apps.apple.com/app/v2raytun/id6476628951',
            'sha256' => 'not-a-sha',
        ];
        $this->postJson('/api/admin/releases', $iosBadSha)
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['sha256']);

        // Invalid platform rejected
        $badPlatform = $this->validAndroidPayload();
        $badPlatform['platform'] = 'macos';
        $this->postJson('/api/admin/releases', $badPlatform)
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['platform']);

        // Updating android release to null sha256 fails
        $androidRelease = AppRelease::factory()->android()->create();
        $this->putJson("/api/admin/releases/{$androidRelease->id}", [
            'sha256' => null,
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['sha256']);

        // Switching ios_guide (null sha256) to android without supplying sha256 fails
        $iosRelease = AppRelease::factory()->iosGuide()->create();
        $this->putJson("/api/admin/releases/{$iosRelease->id}", [
            'platform' => 'android',
        ])
            ->assertUnprocessable()
            ->assertJsonValidationErrors(['sha256']);
    }
}
