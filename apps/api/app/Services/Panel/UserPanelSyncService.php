<?php

namespace App\Services\Panel;

use App\Models\Entitlement;
use App\Models\User;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Throwable;

class UserPanelSyncService
{
    public function __construct(
        private readonly PanelGateway $panelGateway,
    ) {}

    public function syncActiveEntitlement(User $user, ?Entitlement $entitlement): void
    {
        try {
            $this->panelGateway->syncActiveEntitlement($user, $entitlement);

            $user->forceFill([
                'last_panel_synced_at' => now(),
                'last_panel_sync_error' => null,
            ])->save();
        } catch (Throwable $e) {
            $user->forceFill([
                'last_panel_sync_error' => Str::limit($e->getMessage(), 500),
            ])->save();

            Log::warning('Panel sync failed for user', [
                'user_id' => $user->id,
                'marzban_username' => $user->marzban_username,
                'entitlement_id' => $entitlement?->id,
                'error' => Str::limit($e->getMessage(), 500),
            ]);

            throw $e;
        }
    }
}
