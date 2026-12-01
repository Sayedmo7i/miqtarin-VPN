<?php

namespace App\Services;

use App\Exceptions\NoActiveEntitlementException;
use App\Models\Entitlement;
use App\Models\Package;
use App\Models\User;
use Ramsey\Uuid\Uuid;
use Ramsey\Uuid\UuidInterface;

class ExportProfileService
{
    private const EXPORT_UUID_NAMESPACE = 'a3f2c1d0-4e5b-6789-a012-3456789abcde';

    public function exportForUser(User $user): string
    {
        $entitlement = Entitlement::query()
            ->where('user_id', $user->id)
            ->where('status', Entitlement::STATUS_ACTIVE)
            ->with('package')
            ->first();

        if ($entitlement === null || $entitlement->package === null) {
            throw NoActiveEntitlementException::create();
        }

        $clientUuid = $this->resolveClientUuid($user, $entitlement);
        $remark = $entitlement->package->name ?: 'MUQTAREN VPN';

        return $this->buildVlessUri($entitlement->package, $clientUuid, $remark);
    }

    public function resolveClientUuid(User $user, Entitlement $entitlement): string
    {
        if (! empty($user->marzban_vless_uuid)) {
            return strtolower($user->marzban_vless_uuid);
        }

        return Uuid::uuid5(
            $this->exportNamespace(),
            "muqtaren-export:user:{$user->id}:entitlement:{$entitlement->id}",
        )->toString();
    }

    public function buildVlessUri(Package $package, string $clientUuid, string $remark): string
    {
        $params = [
            'encryption' => 'none',
            'security' => $package->profile_security,
            'type' => $package->profile_network ?? 'tcp',
        ];

        if ($package->profile_sni !== null && $package->profile_sni !== '') {
            $params['sni'] = $package->profile_sni;
        }

        if ($package->profile_fingerprint !== null && $package->profile_fingerprint !== '') {
            $params['fp'] = $package->profile_fingerprint;
        }

        if ($package->profile_alpn !== null && $package->profile_alpn !== '') {
            $params['alpn'] = $package->profile_alpn;
        }

        if ($package->profile_allow_insecure) {
            $params['allowInsecure'] = '1';
        }

        $query = http_build_query($params, '', '&', PHP_QUERY_RFC3986);

        return sprintf(
            'vless://%s@%s:%d?%s#%s',
            $clientUuid,
            $package->profile_host,
            $package->profile_port,
            $query,
            rawurlencode($remark),
        );
    }

    private function exportNamespace(): UuidInterface
    {
        return Uuid::fromString(self::EXPORT_UUID_NAMESPACE);
    }
}
