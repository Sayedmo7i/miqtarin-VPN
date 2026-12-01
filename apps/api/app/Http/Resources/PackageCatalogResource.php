<?php

namespace App\Http\Resources;

use App\Models\Package;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Store catalog: commercial fields and high-level profile hint (SNI), not full inbound secrets.
 *
 * @mixin Package
 */
class PackageCatalogResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'description' => $this->description,
            'traffic_quota_gb' => $this->traffic_quota_gb,
            'duration_days' => $this->duration_days,
            'concurrent_connection_limit' => $this->concurrent_connection_limit,
            'price_egp' => $this->price_egp,
            'profile_sni' => $this->profile_sni,
            'profile_security' => $this->profile_security,
        ];
    }
}
