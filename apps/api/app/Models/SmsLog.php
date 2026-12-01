<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'channel',
    'sender',
    'content',
    'status',
    'metadata',
    'error_message',
    'recharge_request_id',
])]
class SmsLog extends Model
{
    public const STATUS_PENDING = 'pending';

    public const STATUS_SUCCESS = 'success';

    public const STATUS_FAILED = 'failed';

    public const STATUS_AWAITING_MATCH = 'awaiting_match';

    public const CHANNEL_SMS_WEBHOOK = 'sms_webhook';

    public function rechargeRequest(): BelongsTo
    {
        return $this->belongsTo(RechargeRequest::class);
    }

    protected function casts(): array
    {
        return [
            'metadata' => 'array',
        ];
    }
}
