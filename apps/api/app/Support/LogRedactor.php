<?php

namespace App\Support;

class LogRedactor
{
    /** @var list<string> */
    private const SENSITIVE_KEYS = [
        'secret',
        'password',
        'pass',
        'token',
        'api_key',
        'api-key',
        'authorization',
        'webhook_secret',
        'client_secret',
        'access_token',
        'refresh_token',
    ];

    public static function redactString(string $value): string
    {
        $patterns = [
            '/([?&]secret=)[^&\s]+/i' => '$1[REDACTED]',
            '/(Bearer\s+)\S+/i' => '$1[REDACTED]',
            '/(password["\']?\s*[:=]\s*)(["\']?)[^"\'&\s]+/i' => '$1$2[REDACTED]',
            '/(api[_-]?key["\']?\s*[:=]\s*)(["\']?)[^"\'&\s]+/i' => '$1$2[REDACTED]',
        ];

        $redacted = $value;
        foreach ($patterns as $pattern => $replacement) {
            $redacted = (string) preg_replace($pattern, $replacement, $redacted);
        }

        return $redacted;
    }

    /**
     * @param  array<string, mixed>  $data
     * @return array<string, mixed>
     */
    public static function redactArray(array $data): array
    {
        $out = [];
        foreach ($data as $key => $value) {
            if (is_string($key) && self::isSensitiveKey($key)) {
                $out[$key] = '[REDACTED]';

                continue;
            }

            if (is_array($value)) {
                /** @var array<string, mixed> $value */
                $out[$key] = self::redactArray($value);

                continue;
            }

            $out[$key] = is_string($value) ? self::redactString($value) : $value;
        }

        return $out;
    }

    private static function isSensitiveKey(string $key): bool
    {
        $normalized = strtolower(str_replace(['-', ' '], '_', $key));

        foreach (self::SENSITIVE_KEYS as $sensitive) {
            if ($normalized === $sensitive || str_contains($normalized, $sensitive)) {
                return true;
            }
        }

        return false;
    }
}
