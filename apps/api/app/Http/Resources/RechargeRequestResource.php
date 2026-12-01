<?php

namespace App\Http\Resources;

use App\Models\RechargeRequest;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin RechargeRequest */
class RechargeRequestResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'amount_egp' => $this->amount_egp,
            'transfer_name' => $this->transfer_name,
            'gateway_code' => $this->gateway_code,
            'status' => $this->status,
            'payment_intent_id' => $this->payment_intent_id,
            'processed_at' => $this->processed_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
