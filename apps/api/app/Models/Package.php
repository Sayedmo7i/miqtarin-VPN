<?php

namespace App\Models;

use Database\Factories\PackageFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'name',
    'description',
    'traffic_quota_gb',
    'duration_days',
    'concurrent_connection_limit',
    'price_egp',
    'is_active',
    'profile_type',
    'profile_host',
    'profile_port',
    'profile_security',
    'profile_sni',
    'profile_alpn',
    'profile_fingerprint',
    'profile_allow_insecure',
    'profile_network',
])]
class Package extends Model
{
    /** @use HasFactory<PackageFactory> */
    use HasFactory;

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'profile_allow_insecure' => 'boolean',
            'traffic_quota_gb' => 'integer',
            'duration_days' => 'integer',
            'concurrent_connection_limit' => 'integer',
            'price_egp' => 'integer',
            'profile_port' => 'integer',
        ];
    }
}
