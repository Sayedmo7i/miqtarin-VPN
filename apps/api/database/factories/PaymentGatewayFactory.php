<?php

namespace Database\Factories;

use App\Models\PaymentGateway;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<PaymentGateway>
 */
class PaymentGatewayFactory extends Factory
{
    protected $model = PaymentGateway::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'name' => 'Test Gateway',
            'code' => PaymentGateway::CODE_VODAFONE_CASH,
            'is_active' => true,
            'webhook_secret' => Str::random(32),
            'phone' => '01000000000',
        ];
    }

    public function vodafoneCash(): static
    {
        return $this->state(fn () => [
            'code' => PaymentGateway::CODE_VODAFONE_CASH,
            'bank_type' => null,
        ]);
    }

    public function instapayBanqueMisr(): static
    {
        return $this->state(fn () => [
            'code' => PaymentGateway::CODE_INSTAPAY,
            'bank_type' => 'banque_misr',
            'name' => 'InstaPay Banque Misr',
        ]);
    }
}
