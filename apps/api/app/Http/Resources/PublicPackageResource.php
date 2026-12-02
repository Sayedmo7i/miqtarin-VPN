<?php

namespace App\Http\Resources;

use App\Models\Package;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Public storefront catalog: commercial attributes only, omitting all internal Panel/VLESS/SNI fields.
 *
 * @mixin Package
 */
class PublicPackageResource extends JsonResource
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
        ];
    }
}
