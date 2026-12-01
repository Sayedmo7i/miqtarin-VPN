<?php

namespace App\Services\SmsBridge;

use App\Models\PaymentGateway;
use App\Models\RechargeRequest;
use App\Models\SmsLog;
use App\Services\WalletService;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class RechargeMatchingService
{
    public const PENDING_WINDOW_HOURS = 2;

    public const RETROACTIVE_DAYS = 3;

    public function __construct(
        private readonly WalletService $walletService,
    ) {}

    public function referenceAlreadyUsed(string $referenceId): bool
    {
        return RechargeRequest::query()
            ->where('status', RechargeRequest::STATUS_APPROVED)
            ->where('payment_intent_id', $referenceId)
            ->exists();
    }

    public function findPendingMatch(
        PaymentGateway $gateway,
        ParsedSmsPayment $parsed,
        ?Carbon $smsReceivedAt = null,
    ): ?RechargeRequest {
        if ($this->referenceAlreadyUsed($parsed->referenceId)) {
            return null;
        }

        $windowStart = ($smsReceivedAt ?? now())->copy()->subHours(self::PENDING_WINDOW_HOURS);
        $gatewayCode = $gateway->gatewayCode();

        $baseQuery = RechargeRequest::query()
            ->where('status', RechargeRequest::STATUS_PENDING)
            ->where('gateway_code', $gatewayCode)
            ->where('created_at', '>=', $windowStart);

        if ($gateway->code === PaymentGateway::CODE_VODAFONE_CASH && $parsed->senderDetail !== null) {
            $byPhone = (clone $baseQuery)
                ->where('transfer_name', $parsed->senderDetail)
                ->where('amount_egp', $parsed->amountEgp)
                ->oldest()
                ->first();

            if ($byPhone !== null) {
                return $byPhone;
            }

            $byPhoneOnly = (clone $baseQuery)
                ->where('transfer_name', $parsed->senderDetail)
                ->oldest()
                ->first();

            if ($byPhoneOnly !== null) {
                return $byPhoneOnly;
            }

            return $baseQuery->oldest()->first();
        }

        return $baseQuery
            ->where('amount_egp', $parsed->amountEgp)
            ->oldest()
            ->first();
    }

    /**
     * @return array{matched: bool, recharge?: RechargeRequest}
     */
    public function tryRetroactiveMatch(RechargeRequest $recharge): array
    {
        if ($recharge->status !== RechargeRequest::STATUS_PENDING) {
            return ['matched' => false];
        }

        $windowStart = now()->subDays(self::RETROACTIVE_DAYS);

        $logs = SmsLog::query()
            ->where('status', SmsLog::STATUS_AWAITING_MATCH)
            ->where('created_at', '>=', $windowStart)
            ->oldest()
            ->get();

        foreach ($logs as $log) {
            $metadata = $log->metadata ?? [];
            $referenceId = $metadata['reference_id'] ?? null;

            if ($referenceId === null || $this->referenceAlreadyUsed($referenceId)) {
                continue;
            }

            $gatewayCode = $metadata['gateway_code'] ?? null;
            if ($gatewayCode !== $recharge->gateway_code) {
                continue;
            }

            $amountEgp = (int) ($metadata['amount_egp'] ?? 0);
            $senderDetail = $metadata['sender_detail'] ?? null;

            if ($amountEgp !== $recharge->amount_egp) {
                continue;
            }

            if ($senderDetail !== null && $senderDetail !== $recharge->transfer_name) {
                continue;
            }

            $parsed = new ParsedSmsPayment($amountEgp, $senderDetail, $referenceId);
            $this->approveMatch($recharge, $log, $parsed);

            return ['matched' => true, 'recharge' => $recharge->fresh()];
        }

        return ['matched' => false];
    }

    public function approveMatch(
        RechargeRequest $recharge,
        SmsLog $smsLog,
        ParsedSmsPayment $parsed,
    ): RechargeRequest {
        if ($this->referenceAlreadyUsed($parsed->referenceId)) {
            return $recharge;
        }

        return DB::transaction(function () use ($recharge, $smsLog, $parsed): RechargeRequest {
            $locked = RechargeRequest::query()
                ->whereKey($recharge->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($locked->status !== RechargeRequest::STATUS_PENDING) {
                return $locked;
            }

            if ($this->referenceAlreadyUsed($parsed->referenceId)) {
                return $locked;
            }

            $reference = sprintf('recharge:%d:ref:%s', $locked->id, $parsed->referenceId);
            $this->walletService->credit($locked->user, $locked->amount_egp, $reference);

            $locked->status = RechargeRequest::STATUS_APPROVED;
            $locked->payment_intent_id = $parsed->referenceId;
            $locked->processed_at = now();
            $locked->save();

            $smsLog->status = SmsLog::STATUS_SUCCESS;
            $smsLog->recharge_request_id = $locked->id;
            $smsLog->metadata = array_merge($smsLog->metadata ?? [], [
                'reference_id' => $parsed->referenceId,
                'matched_recharge_id' => $locked->id,
            ]);
            $smsLog->save();

            return $locked->fresh();
        });
    }

    public function markAwaitingMatch(SmsLog $smsLog, ParsedSmsPayment $parsed, PaymentGateway $gateway): void
    {
        $smsLog->status = SmsLog::STATUS_AWAITING_MATCH;
        $smsLog->metadata = array_merge($smsLog->metadata ?? [], [
            'amount_egp' => $parsed->amountEgp,
            'sender_detail' => $parsed->senderDetail,
            'reference_id' => $parsed->referenceId,
            'gateway_code' => $gateway->gatewayCode(),
        ]);
        $smsLog->save();
    }
}
