<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\RechargeRequest;
use App\Models\SmsLog;
use App\Models\User;
use App\Services\Admin\SmsBridgeOpsService;
use Illuminate\View\View;

class DashboardWebController extends Controller
{
    public function __invoke(SmsBridgeOpsService $smsBridgeOps): View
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

        return view('admin.dashboard', [
            'pendingCount' => RechargeRequest::query()
                ->where('status', RechargeRequest::STATUS_PENDING)
                ->count(),
            'panelErrorCount' => User::query()
                ->whereNotNull('last_panel_sync_error')
                ->count(),
            'smsOps' => $smsBridgeOps->summary(),
            'pendingRecharges' => $pendingRecharges,
            'recentSms' => $recentSms,
            'panelSyncErrors' => $panelSyncErrors,
        ]);
    }
}
