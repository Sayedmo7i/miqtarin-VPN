<?php

namespace App\Http\Requests;

use App\Http\Requests\Concerns\PackageValidationRules;
use Illuminate\Foundation\Http\FormRequest;

class StorePackageRequest extends FormRequest
{
    use PackageValidationRules;

    public function authorize(): bool
    {
        return $this->user()?->is_admin === true;
    }

    protected function prepareForValidation(): void
    {
        if ($this->isAdminWebForm()) {
            $this->merge([
                'is_active' => $this->boolean('is_active'),
                'profile_allow_insecure' => $this->boolean('profile_allow_insecure'),
                'profile_network' => $this->filled('profile_network') ? $this->input('profile_network') : null,
            ]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return $this->packageRules(partial: false);
    }

    private function isAdminWebForm(): bool
    {
        $contentType = (string) $this->header('Content-Type');

        return ! $this->expectsJson()
            && ! str_contains($contentType, 'application/json');
    }
}
