<?php

namespace Database\Factories;

use App\Models\AppRelease;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<AppRelease>
 */
class AppReleaseFactory extends Factory
{
    protected $model = AppRelease::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $version = fake()->semver();

        return [
            'platform' => AppRelease::PLATFORM_ANDROID,
            'version' => $version,
            'download_url' => "https://cdn.muqtaren.com/releases/muqtaren-{$version}.apk",
            'mirror_url' => "https://github.com/Sayedmo7i/miqtarin-VPN/releases/download/v{$version}/muqtaren-{$version}.apk",
            'sha256' => hash('sha256', fake()->unique()->uuid()),
            'file_size_bytes' => fake()->numberBetween(15_000_000, 75_000_000),
            'release_notes' => fake()->sentence(),
            'is_active' => true,
            'published_at' => now(),
        ];
    }

    public function android(): static
    {
        return $this->state(function (array $attributes): array {
            $version = $attributes['version'] ?? fake()->semver();

            return [
                'platform' => AppRelease::PLATFORM_ANDROID,
                'download_url' => "https://cdn.muqtaren.com/releases/muqtaren-{$version}.apk",
                'mirror_url' => "https://github.com/Sayedmo7i/miqtarin-VPN/releases/download/v{$version}/muqtaren-{$version}.apk",
                'sha256' => $attributes['sha256'] ?? hash('sha256', fake()->unique()->uuid()),
            ];
        });
    }

    public function windows(): static
    {
        return $this->state(function (array $attributes): array {
            $version = $attributes['version'] ?? fake()->semver();

            return [
                'platform' => AppRelease::PLATFORM_WINDOWS,
                'download_url' => "https://cdn.muqtaren.com/releases/muqtaren-{$version}.exe",
                'mirror_url' => "https://github.com/Sayedmo7i/miqtarin-VPN/releases/download/v{$version}/muqtaren-{$version}.exe",
                'sha256' => $attributes['sha256'] ?? hash('sha256', fake()->unique()->uuid()),
            ];
        });
    }

    public function iosGuide(): static
    {
        return $this->state(fn (array $attributes): array => [
            'platform' => AppRelease::PLATFORM_IOS_GUIDE,
            'download_url' => 'https://apps.apple.com/app/v2raytun/id6476628951',
            'mirror_url' => null,
            'sha256' => null,
            'file_size_bytes' => null,
        ]);
    }

    public function inactive(): static
    {
        return $this->state(fn (array $attributes): array => [
            'is_active' => false,
        ]);
    }
}
