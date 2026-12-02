<?php

namespace App\Http\Controllers;

use App\Models\PaymentGateway;
use Illuminate\Http\JsonResponse;

class PaymentGatewayController extends Controller
{
    public function index(): JsonResponse
    {
        $gateways = PaymentGateway::query()
            ->where('is_active', true)
            ->orderBy('id')
            ->get()
            ->map(fn (PaymentGateway $gateway): array => [
                'id' => $gateway->id,
                'name' => $gateway->name,
                'code' => $gateway->code,
                'gateway_code' => $gateway->gatewayCode(),
                'phone' => $gateway->phone,
                'instapay_username' => $gateway->instapay_username,
                'account_holder' => $gateway->account_holder,
                'account_identifier' => $gateway->account_identifier,
                'bank_type' => $gateway->bank_type,
                'notes' => $gateway->notes,
            ])
            ->values();

        return response()->json([
            'data' => $gateways,
        ]);
    }
}
