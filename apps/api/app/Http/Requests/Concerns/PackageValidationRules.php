<?php

namespace App\Http\Requests\Concerns;

trait PackageValidationRules
{
    /**
     * @return array<string, mixed>
     */
    protected function packageRules(bool $partial = false): array
    {
        $required = $partial ? 'sometimes' : 'required';

        return [
            'name' => [$required, 'string', 'max:255'],
            'description' => ['nullable', 'string', 'max:2000'],
            'traffic_quota_gb' => [$required, 'integer', 'min:1'],
            'duration_days' => [$required, 'integer', 'min:1'],
            'concurrent_connection_limit' => [$required, 'integer', 'min:1', 'max:100'],
            'price_egp' => [$required, 'integer', 'min:0'],
            'is_active' => ['sometimes', 'boolean'],
            'profile_type' => [$required, 'string', 'in:vless'],
            'profile_host' => [$required, 'string', 'max:255'],
            'profile_port' => [$required, 'integer', 'min:1', 'max:65535'],
            'profile_security' => [$required, 'string', 'in:tls,reality,none'],
            'profile_sni' => ['nullable', 'string', 'max:255', 'required_if:profile_security,tls,reality'],
            'profile_alpn' => ['nullable', 'string', 'max:255'],
            'profile_fingerprint' => ['nullable', 'string', 'max:64'],
            'profile_allow_insecure' => ['sometimes', 'boolean'],
            'profile_network' => ['nullable', 'string', 'in:tcp,ws,grpc'],
        ];
    }
}
