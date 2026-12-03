<?php

namespace App\Http\Resources;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin User
 */
class AdminAccountResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        /** @var User $user */
        $user = $this->resource;
        $latestEntitlement = $this->whenLoaded('entitlements', fn () => $user->entitlements->first());

        return [
            'id' => $user->id,
            'username' => $user->username,
            'email' => $user->email,
            'email_verified' => $user->email_verified_at !== null,
            'email_verified_at' => $user->email_verified_at?->toIso8601String(),
            'phone' => $user->phone,
            'phone_verified' => $user->phone_verified_at !== null,
            'phone_verified_at' => $user->phone_verified_at?->toIso8601String(),
            'is_admin' => (bool) $user->is_admin,
            'marzban_username' => $user->marzban_username,
            'last_panel_synced_at' => $user->last_panel_synced_at?->toIso8601String(),
            'last_panel_sync_error' => $user->last_panel_sync_error,
            'wallet_balance_egp' => (int) ($user->wallet?->balance_egp ?? 0),
            'active_entitlements_count' => (int) ($user->active_entitlements_count ?? 0),
            'queued_entitlements_count' => (int) ($user->queued_entitlements_count ?? 0),
            'latest_entitlement' => $latestEntitlement !== null
                ? (new EntitlementResource($latestEntitlement))->resolve($request)
                : null,
            'created_at' => $user->created_at?->toIso8601String(),
        ];
    }
}
