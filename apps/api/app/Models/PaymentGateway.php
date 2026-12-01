<?php

namespace App\Models;

use Database\Factories\PaymentGatewayFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

#[Fillable([
    'name',
    'code',
    'is_active',
    'webhook_secret',
    'phone',
    'account_identifier',
    'bank_type',
    'instapay_username',
    'account_holder',
    'notes',
])]
class PaymentGateway extends Model
{
    /** @use HasFactory<PaymentGatewayFactory> */
    use HasFactory;

    public const CODE_VODAFONE_CASH = 'vodafone_cash';

    public const CODE_INSTAPAY = 'instapay';

    public function gatewayCode(): string
    {
        return "{$this->code}:{$this->id}";
    }

    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
        ];
    }
}
