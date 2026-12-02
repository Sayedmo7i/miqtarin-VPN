<?php

namespace App\Services\Panel;

use App\Models\Entitlement;
use App\Models\Package;
use App\Models\User;

class MarzbanUserPayloadBuilder
{
    private const BYTES_PER_GB = 1_073_741_824;

    /**
     * @param  array<string, list<string>>  $defaultInbounds
     * @return array<string, mixed>
     */
    public static function build(User $user, string $marzbanUsername, ?Entitlement $entitlement, array $defaultInbounds = []): array
    {
        if ($entitlement === null) {
            return [
                'username' => $marzbanUsername,
                'status' => 'disabled',
                'proxies' => self::proxiesForUser($user, 'vless'),
                'inbounds' => self::inboundsForProtocol('vless', $defaultInbounds),
                'data_limit' => 0,
                'expire' => 0,
                'data_limit_reset_strategy' => 'no_reset',
                'note' => 'muqtaren:no_active_entitlement',
            ];
        }

        $entitlement->loadMissing('package');
        $package = $entitlement->package;
        $protocol = self::protocolForPackage($package);

        return [
            'username' => $marzbanUsername,
            'status' => 'active',
            'proxies' => self::proxiesForUser($user, $protocol),
            'inbounds' => self::inboundsForProtocol($protocol, $defaultInbounds),
            'data_limit' => max(0, $entitlement->traffic_quota_gb) * self::BYTES_PER_GB,
            'expire' => self::expireTimestamp($entitlement),
            'data_limit_reset_strategy' => 'no_reset',
            'note' => self::noteForPackage($package),
        ];
    }

    /**
     * @return array<string, array<string, mixed>>
     */
    private static function proxiesForUser(User $user, string $protocol): array
    {
        $settings = [];

        if ($protocol === 'vless' && is_string($user->marzban_vless_uuid) && $user->marzban_vless_uuid !== '') {
            $settings['id'] = $user->marzban_vless_uuid;
        }

        return [$protocol => $settings];
    }

    /**
     * @param  array<string, list<string>>  $defaultInbounds
     * @return array<string, list<string>>
     */
    private static function inboundsForProtocol(string $protocol, array $defaultInbounds): array
    {
        $tags = $defaultInbounds[$protocol] ?? [];

        if ($tags === [] && $protocol === 'vless') {
            $tags = ['VLESS TCP REALITY'];
        }

        return [$protocol => array_values($tags)];
    }

    private static function protocolForPackage(Package $package): string
    {
        $type = $package->profile_type ?: 'vless';

        return strtolower($type);
    }

    private static function noteForPackage(Package $package): string
    {
        $limit = max(1, (int) $package->concurrent_connection_limit);
        $security = $package->profile_security ?: 'reality';
        $sni = $package->profile_sni ?: 'ea.com';

        return "muqtaren:concurrent={$limit};security={$security};sni={$sni}";
    }

    private static function expireTimestamp(Entitlement $entitlement): int
    {
        if ($entitlement->ends_at === null) {
            return 0;
        }

        return $entitlement->ends_at->utc()->timestamp;
    }
}
