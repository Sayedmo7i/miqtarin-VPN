<?php

namespace App\Http\Requests\Concerns;

use App\Models\AppRelease;
use Closure;
use Illuminate\Validation\Rule;

trait AppReleaseValidationRules
{
    /**
     * @return array<string, mixed>
     */
    protected function baseReleaseRules(bool $partial, ?AppRelease $existingRelease = null): array
    {
        $required = $partial ? 'sometimes' : 'required';

        $effectivePlatform = $this->input('platform', $existingRelease?->platform);
        $isBinaryPlatform = in_array($effectivePlatform, AppRelease::BINARY_PLATFORMS, true);

        if ($isBinaryPlatform) {
            $sha256Rule = (! $partial || $this->exists('sha256') || $existingRelease?->sha256 === null)
                ? 'required'
                : 'sometimes';
        } else {
            $sha256Rule = 'nullable';
        }

        return [
            'platform' => [$required, 'string', Rule::in(AppRelease::PLATFORMS)],
            'version' => [$required, 'string', 'max:64'],
            'download_url' => [$required, 'string', 'max:2048', 'url:https', $this->strictHttpsUrlRule()],
            'mirror_url' => ['nullable', 'string', 'max:2048', 'url:https', $this->strictHttpsUrlRule()],
            'sha256' => [$sha256Rule, 'string', 'regex:/^[a-f0-9]{64}$/i'],
            'file_size_bytes' => ['nullable', 'integer', 'min:0'],
            'release_notes' => ['nullable', 'string', 'max:10000'],
            'is_active' => ['sometimes', 'boolean'],
            'published_at' => ['nullable', 'date'],
        ];
    }

    private function strictHttpsUrlRule(): Closure
    {
        return static function (string $attribute, mixed $value, Closure $fail): void {
            if (! is_string($value) || $value === '') {
                return;
            }

            $scheme = parse_url($value, PHP_URL_SCHEME);
            $host = parse_url($value, PHP_URL_HOST);

            if (! is_string($scheme) || strtolower($scheme) !== 'https' || ! is_string($host) || $host === '') {
                $fail("The {$attribute} field must be a valid HTTPS URL.");
            }
        };
    }
}
