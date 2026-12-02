<?php

namespace App\Http\Controllers;

use App\Models\PaymentGateway;
use App\Services\SmsBridge\SmsPaymentWebhookService;
use App\Support\LogRedactor;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class SmsPaymentWebhookController extends Controller
{
    public function __construct(
        private readonly SmsPaymentWebhookService $webhookService,
    ) {}

    public function handle(Request $request): JsonResponse
    {
        $gatewayCode = $request->query('gateway');
        $secret = $request->query('secret') ?? $request->header('X-Webhook-Secret');

        if (! is_string($gatewayCode) || $gatewayCode === '') {
            return response()->json(['message' => 'Gateway query parameter is required.'], 422);
        }

        if (! is_string($secret) || $secret === '') {
            return response()->json(['message' => 'Webhook secret is required.'], 401);
        }

        $gateway = PaymentGateway::query()
            ->where('code', $gatewayCode)
            ->where('is_active', true)
            ->first();

        if ($gateway === null || ! hash_equals((string) $gateway->webhook_secret, $secret)) {
            Log::warning('SMS payment webhook rejected', LogRedactor::redactArray([
                'gateway_code' => $gatewayCode,
                'reason' => 'invalid_gateway_or_secret',
                'has_query_secret' => $request->query('secret') !== null,
                'has_header_secret' => $request->header('X-Webhook-Secret') !== null,
            ]));

            return response()->json(['message' => 'Invalid gateway or webhook secret.'], 403);
        }

        $payload = $request->json()->all();
        if ($payload === []) {
            $payload = $request->all();
        }

        $result = $this->webhookService->handle($gateway, $payload);

        return response()->json($result);
    }
}
