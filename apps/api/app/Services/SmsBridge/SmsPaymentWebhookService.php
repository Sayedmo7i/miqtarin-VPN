<?php

namespace App\Services\SmsBridge;

use App\Models\PaymentGateway;
use App\Models\SmsLog;
use Illuminate\Http\Exceptions\HttpResponseException;
use Illuminate\Support\Facades\Log;

class SmsPaymentWebhookService
{
    public function __construct(
        private readonly SmsPaymentParser $parser,
        private readonly RechargeMatchingService $matchingService,
    ) {}

    /**
     * @param  array<string, mixed>  $payload
     * @return array<string, mixed>
     */
    public function handle(PaymentGateway $gateway, array $payload): array
    {
        $content = $this->extractMessageContent($payload);
        $sender = $this->extractSender($payload);

        if ($content === null || trim($content) === '') {
            throw new HttpResponseException(response()->json([
                'message' => 'SMS body is required.',
            ], 422));
        }

        $smsLog = SmsLog::query()->create([
            'channel' => SmsLog::CHANNEL_SMS_WEBHOOK,
            'sender' => $sender,
            'content' => $content,
            'status' => SmsLog::STATUS_PENDING,
            'metadata' => [
                'gateway_code' => $gateway->gatewayCode(),
                'gateway_id' => $gateway->id,
            ],
        ]);

        $parsed = $this->parser->parse($content, $gateway);

        if ($parsed === null) {
            $smsLog->status = SmsLog::STATUS_FAILED;
            $smsLog->error_message = 'Could not parse SMS content for this gateway.';
            $smsLog->save();

            throw new HttpResponseException(response()->json([
                'message' => 'Could not parse SMS content.',
                'sms_log_id' => $smsLog->id,
            ], 422));
        }

        $smsLog->metadata = array_merge($smsLog->metadata ?? [], [
            'amount_egp' => $parsed->amountEgp,
            'sender_detail' => $parsed->senderDetail,
            'reference_id' => $parsed->referenceId,
        ]);
        $smsLog->save();

        if ($this->matchingService->referenceAlreadyUsed($parsed->referenceId)) {
            $smsLog->status = SmsLog::STATUS_SUCCESS;
            $smsLog->error_message = 'Duplicate reference; idempotent skip.';
            $smsLog->save();

            return [
                'status' => 'idempotent',
                'message' => 'Payment reference already processed.',
                'reference_id' => $parsed->referenceId,
                'sms_log_id' => $smsLog->id,
            ];
        }

        $recharge = $this->matchingService->findPendingMatch($gateway, $parsed);

        if ($recharge === null) {
            $this->matchingService->markAwaitingMatch($smsLog, $parsed, $gateway);

            return [
                'status' => 'awaiting_match',
                'parsed' => [
                    'amount_egp' => $parsed->amountEgp,
                    'sender_detail' => $parsed->senderDetail,
                    'reference_id' => $parsed->referenceId,
                ],
                'sms_log_id' => $smsLog->id,
            ];
        }

        $approved = $this->matchingService->approveMatch($recharge, $smsLog, $parsed);

        Log::info('SMS payment matched and approved', [
            'recharge_id' => $approved->id,
            'reference_id' => $parsed->referenceId,
        ]);

        return [
            'status' => 'approved',
            'recharge_request_id' => $approved->id,
            'reference_id' => $parsed->referenceId,
            'sms_log_id' => $smsLog->id,
        ];
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    private function extractMessageContent(array $payload): ?string
    {
        foreach (['content', 'text', 'message', 'msg', 'body'] as $key) {
            if (isset($payload[$key]) && is_string($payload[$key])) {
                return $payload[$key];
            }
        }

        return null;
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    private function extractSender(array $payload): ?string
    {
        foreach (['from', 'sender', 'phone'] as $key) {
            if (isset($payload[$key]) && is_string($payload[$key])) {
                return $payload[$key];
            }
        }

        return null;
    }
}
