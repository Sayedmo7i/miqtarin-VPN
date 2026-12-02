<?php

namespace App\Http\Requests;

use App\Http\Requests\Concerns\AppReleaseValidationRules;
use App\Models\AppRelease;
use Illuminate\Foundation\Http\FormRequest;

class UpdateAppReleaseRequest extends FormRequest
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
        /** @var AppRelease|null $release */
        $release = $this->route('release');

        return $this->baseReleaseRules(partial: true, existingRelease: $release);
    }
}
