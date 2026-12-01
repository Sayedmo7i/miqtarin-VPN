<?php

namespace App\Http\Resources;

use App\Models\SmsLog;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin SmsLog */
class SmsLogResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'channel' => $this->channel,
            'sender' => $this->sender,
            'content' => $this->content,
            'status' => $this->status,
            'metadata' => $this->metadata,
            'error_message' => $this->error_message,
            'recharge_request_id' => $this->recharge_request_id,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
