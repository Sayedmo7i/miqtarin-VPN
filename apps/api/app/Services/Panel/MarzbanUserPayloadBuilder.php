<?php

namespace App\Services\Panel;

use App\Models\Entitlement;
use App\Models\Package;

class MarzbanUserPayloadBuilder
{
    private const BYTES_PER_GB = 1_073_741_824;

    /**
     * @param  array<string, mixed>  $defaultInbounds
     * @return array<string, mixed>
     */
    public static function build(string $marzbanUsername, ?Entitlement $entitlement, array $defaultInbounds = []): array
    {
        if ($entitlement === null) {
            return [
                'username' => $marzbanUsername,
                'status' => 'disabled',
                'proxies' => ['vless' => []],
                'inbounds' => $defaultInbounds,
                'data_limit' => 0,
                'expire' => 0,
            ];
        }

        $entitlement->loadMissing('package');
        $package = $entitlement->package;

        return [
            'username' => $marzbanUsername,
            'status' => 'active',
            'proxies' => self::proxiesForPackage($package),
            'inbounds' => $defaultInbounds,
            'data_limit' => max(0, $entitlement->traffic_quota_gb) * self::BYTES_PER_GB,
            'expire' => self::expireTimestamp($entitlement),
        ];
    }

    /**
     * @return array<string, array<string, mixed>>
     */
    private static function proxiesForPackage(Package $package): array
    {
        $type = $package->profile_type ?: 'vless';

        return [$type => []];
    }

    private static function expireTimestamp(Entitlement $entitlement): int
    {
        if ($entitlement->ends_at === null) {
            return 0;
        }

        return $entitlement->ends_at->utc()->timestamp;
    }
}
