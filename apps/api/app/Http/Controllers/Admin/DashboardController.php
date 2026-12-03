<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\AdminRechargeRequestResource;
use App\Http\Resources\SmsLogResource;
use App\Models\Entitlement;
use App\Models\RechargeRequest;
use App\Models\SmsLog;
use App\Models\User;
use App\Services\Admin\SmsBridgeOpsService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __invoke(Request $request, SmsBridgeOpsService $smsBridgeOps): JsonResponse
    {
        $pendingRecharges = RechargeRequest::query()
            ->with('user')
            ->where('status', RechargeRequest::STATUS_PENDING)
            ->latest()
            ->limit(10)
            ->get();

        $recentSms = SmsLog::query()
            ->latest()
            ->limit(8)
            ->get();

        $panelSyncErrors = User::query()
            ->whereNotNull('last_panel_sync_error')
            ->orderByDesc('updated_at')
            ->limit(8)
            ->get(['id', 'username', 'marzban_username', 'last_panel_synced_at', 'last_panel_sync_error']);

        return response()->json([
            'data' => [
                'pending_count' => RechargeRequest::query()
                    ->where('status', RechargeRequest::STATUS_PENDING)
                    ->count(),
                'panel_error_count' => User::query()
                    ->whereNotNull('last_panel_sync_error')
                    ->count(),
                'active_entitlements_count' => Entitlement::query()
                    ->where('status', Entitlement::STATUS_ACTIVE)
                    ->count(),
                'sms_ops' => $smsBridgeOps->summary(),
                'pending_recharges' => AdminRechargeRequestResource::collection($pendingRecharges)->resolve($request),
                'recent_sms' => SmsLogResource::collection($recentSms)->resolve($request),
                'panel_sync_errors' => $panelSyncErrors->map(fn (User $user): array => [
                    'id' => $user->id,
                    'username' => $user->username,
                    'marzban_username' => $user->marzban_username,
                    'last_panel_synced_at' => $user->last_panel_synced_at?->toIso8601String(),
                    'last_panel_sync_error' => $user->last_panel_sync_error,
                ])->values()->all(),
            ],
        ]);
    }
}
