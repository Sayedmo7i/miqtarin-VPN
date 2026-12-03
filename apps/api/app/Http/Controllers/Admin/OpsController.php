<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\Admin\SmsBridgeOpsService;
use Illuminate\Http\JsonResponse;

class OpsController extends Controller
{
    public function smsBridge(SmsBridgeOpsService $ops): JsonResponse
    {
        return response()->json([
            'data' => $ops->summary(),
        ]);
    }

    public function panelSync(): JsonResponse
    {
        $users = User::query()
            ->whereNotNull('last_panel_sync_error')
            ->orderByDesc('updated_at')
            ->limit(50)
            ->get(['id', 'username', 'marzban_username', 'last_panel_synced_at', 'last_panel_sync_error']);

        return response()->json([
            'data' => $users->map(fn (User $user) => [
                'id' => $user->id,
                'username' => $user->username,
                'marzban_username' => $user->marzban_username,
                'last_panel_synced_at' => $user->last_panel_synced_at?->toIso8601String(),
                'last_panel_sync_error' => $user->last_panel_sync_error,
            ]),
        ]);
    }
}
