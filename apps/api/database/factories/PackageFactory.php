<?php

namespace Database\Factories;

use App\Models\Package;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Package>
 */
class PackageFactory extends Factory
{
    protected $model = Package::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => fake()->words(3, true),
            'description' => fake()->optional()->sentence(),
            'traffic_quota_gb' => fake()->numberBetween(50, 500),
            'duration_days' => fake()->randomElement([7, 30, 90]),
            'concurrent_connection_limit' => fake()->numberBetween(1, 5),
            'price_egp' => fake()->numberBetween(50, 500),
            'is_active' => true,
            'profile_type' => 'vless',
            'profile_host' => fake()->domainName(),
            'profile_port' => 443,
            'profile_security' => 'tls',
            'profile_sni' => 'ea.com',
            'profile_alpn' => 'h2,http/1.1',
            'profile_fingerprint' => 'chrome',
            'profile_allow_insecure' => false,
            'profile_network' => 'tcp',
        ];
    }

    public function inactive(): static
    {
        return $this->state(fn (array $attributes) => [
            'is_active' => false,
        ]);
    }
}
