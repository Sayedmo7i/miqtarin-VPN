<?php

namespace App\Services\Admin;

use App\Models\SmsLog;
use Illuminate\Support\Carbon;

class SmsBridgeOpsService
{
    /**
     * @return array<string, mixed>
     */
    public function summary(): array
    {
        $lastWebhookAt = SmsLog::query()
            ->where('channel', SmsLog::CHANNEL_SMS_WEBHOOK)
            ->max('created_at');

        $failedTotal = SmsLog::query()
            ->where('channel', SmsLog::CHANNEL_SMS_WEBHOOK)
            ->where('status', SmsLog::STATUS_FAILED)
            ->count();

        $since = Carbon::now()->subDay();
        $failedLast24h = SmsLog::query()
            ->where('channel', SmsLog::CHANNEL_SMS_WEBHOOK)
            ->where('status', SmsLog::STATUS_FAILED)
            ->where('created_at', '>=', $since)
            ->count();

        $awaitingMatch = SmsLog::query()
            ->where('status', SmsLog::STATUS_AWAITING_MATCH)
            ->count();

        $successLast24h = SmsLog::query()
            ->where('channel', SmsLog::CHANNEL_SMS_WEBHOOK)
            ->where('status', SmsLog::STATUS_SUCCESS)
            ->where('created_at', '>=', $since)
            ->count();

        return [
            'last_webhook_at' => $lastWebhookAt !== null ? Carbon::parse($lastWebhookAt)->toIso8601String() : null,
            'last_webhook_at_cairo' => $lastWebhookAt !== null
                ? Carbon::parse($lastWebhookAt)->timezone('Africa/Cairo')->toIso8601String()
                : null,
            'failures' => [
                'total' => $failedTotal,
                'last_24h' => $failedLast24h,
            ],
            'awaiting_match' => $awaitingMatch,
            'success_last_24h' => $successLast24h,
        ];
    }
}
