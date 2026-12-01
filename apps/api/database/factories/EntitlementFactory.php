<?php

namespace Database\Factories;

use App\Models\Entitlement;
use App\Models\Package;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Entitlement>
 */
class EntitlementFactory extends Factory
{
    protected $model = Entitlement::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $package = Package::factory()->create();
        $durationDays = $package->duration_days;

        return [
            'user_id' => User::factory(),
            'package_id' => $package->id,
            'status' => Entitlement::STATUS_ACTIVE,
            'starts_at' => now(),
            'ends_at' => now()->addDays($durationDays),
            'duration_days' => $durationDays,
            'traffic_quota_gb' => $package->traffic_quota_gb,
            'traffic_used_gb' => 0,
            'traffic_exhausted' => false,
            'queue_position' => null,
        ];
    }

    public function queued(int $position = 1): static
    {
        return $this->state(fn (array $attributes) => [
            'status' => Entitlement::STATUS_QUEUED,
            'starts_at' => null,
            'ends_at' => null,
            'queue_position' => $position,
        ]);
    }
}
