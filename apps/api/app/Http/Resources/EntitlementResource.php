<?php

namespace App\Http\Resources;

use App\Models\Entitlement;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Entitlement */
class EntitlementResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'package_id' => $this->package_id,
            'package_name' => $this->whenLoaded('package', fn () => $this->package->name),
            'status' => $this->status,
            'starts_at' => $this->starts_at?->toIso8601String(),
            'ends_at' => $this->ends_at?->toIso8601String(),
            'duration_days' => $this->duration_days,
            'traffic_quota_gb' => $this->traffic_quota_gb,
            'traffic_used_gb' => $this->traffic_used_gb,
            'traffic_exhausted' => $this->traffic_exhausted,
            'queue_position' => $this->queue_position,
        ];
    }
}
