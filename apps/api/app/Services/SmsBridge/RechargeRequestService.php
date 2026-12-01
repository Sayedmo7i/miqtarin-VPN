<?php

namespace App\Services\SmsBridge;

use App\Models\PaymentGateway;
use App\Models\RechargeRequest;
use App\Models\User;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Validation\ValidationException;

class RechargeRequestService
{
    public function __construct(
        private readonly RechargeMatchingService $matchingService,
    ) {}

    /**
     * @param  array{amount: int, gateway_code: string, sender_detail: string}  $input
     * @return array{recharge: RechargeRequest, auto_approved: bool}
     */
    public function createForUser(User $user, array $input): array
    {
        $gateway = $this->resolveGateway($input['gateway_code']);

        $recharge = RechargeRequest::query()->create([
            'user_id' => $user->id,
            'amount_egp' => $input['amount'],
            'transfer_name' => $input['sender_detail'],
            'gateway_code' => $gateway->gatewayCode(),
            'status' => RechargeRequest::STATUS_PENDING,
        ]);

        $retro = $this->matchingService->tryRetroactiveMatch($recharge);
        $recharge = $retro['recharge'] ?? $recharge->fresh();

        return [
            'recharge' => $recharge,
            'auto_approved' => $recharge->status === RechargeRequest::STATUS_APPROVED,
        ];
    }

    public function resolveGateway(string $gatewayCode): PaymentGateway
    {
        if (! preg_match('/^(vodafone_cash|instapay):(\d+)$/', $gatewayCode, $matches)) {
            throw ValidationException::withMessages([
                'gateway_code' => ['Gateway code must be in the form type:id (e.g. vodafone_cash:1).'],
            ]);
        }

        $gateway = PaymentGateway::query()
            ->where('id', (int) $matches[2])
            ->where('code', $matches[1])
            ->where('is_active', true)
            ->first();

        if ($gateway === null) {
            throw new HttpResponseException(response()->json([
                'message' => 'Payment gateway not found or inactive.',
            ], 422));
        }

        return $gateway;
    }
}
