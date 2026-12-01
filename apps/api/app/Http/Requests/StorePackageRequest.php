<?php

namespace App\Http\Requests;

use App\Http\Requests\Concerns\PackageValidationRules;
use Illuminate\Foundation\Http\FormRequest;

class StorePackageRequest extends FormRequest
{
    use PackageValidationRules;

    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return $this->packageRules(partial: false);
    }
}
