<?php

namespace App\Http\Resources;

use App\Models\Package;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin Package
 */
class PackageResource extends JsonResource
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
            'is_active' => $this->is_active,
            'connection_profile' => [
                'type' => $this->profile_type,
                'host' => $this->profile_host,
                'port' => $this->profile_port,
                'security' => $this->profile_security,
                'sni' => $this->profile_sni,
                'alpn' => $this->profile_alpn,
                'fingerprint' => $this->profile_fingerprint,
                'allow_insecure' => $this->profile_allow_insecure,
                'network' => $this->profile_network,
            ],
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
