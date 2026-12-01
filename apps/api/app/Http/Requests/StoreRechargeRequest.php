<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreRechargeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'amount' => ['required', 'integer', 'min:1'],
            'gateway_code' => ['required', 'string', 'max:64'],
            'sender_detail' => ['required', 'string', 'regex:/^01\d{9}$/'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'sender_detail.regex' => 'Sender detail must be an Egyptian mobile number (01xxxxxxxxx).',
        ];
    }
}
