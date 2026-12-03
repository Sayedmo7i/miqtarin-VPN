<?php

namespace App\Http\Requests;

use App\Http\Requests\Concerns\AppReleaseValidationRules;
use Illuminate\Foundation\Http\FormRequest;

class StoreAppReleaseRequest extends FormRequest
{
    use AppReleaseValidationRules;

    public function authorize(): bool
    {
        return $this->user()?->is_admin === true;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return $this->baseReleaseRules(partial: false);
    }
}
