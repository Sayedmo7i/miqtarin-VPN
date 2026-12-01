<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\RejectRechargeRequest;
use App\Models\RechargeRequest;
use App\Models\SmsLog;
use App\Services\Admin\AdminRechargeService;
use App\Services\Admin\SmsBridgeOpsService;
use Illuminate\Http\RedirectResponse;
use Illuminate\View\View;
use InvalidArgumentException;

class RechargeWebController extends Controller
{
    public function __construct(
        private readonly AdminRechargeService $adminRechargeService,
    ) {}

    public function recharges(): View
    {
        $recharges = RechargeRequest::query()
            ->with('user')
            ->where('status', RechargeRequest::STATUS_PENDING)
            ->latest()
            ->get();

        return view('admin.recharges', [
            'recharges' => $recharges,
        ]);
    }

    public function smsLogs(SmsBridgeOpsService $smsBridgeOps): View
    {
        $logs = SmsLog::query()
            ->latest()
            ->limit(100)
            ->get();

        return view('admin.sms-logs', [
            'logs' => $logs,
            'smsOps' => $smsBridgeOps->summary(),
        ]);
    }

    public function approve(RechargeRequest $recharge): RedirectResponse
    {
        try {
            $this->adminRechargeService->manualApprove($recharge);
        } catch (InvalidArgumentException $e) {
            return redirect()
                ->route('admin.recharges.index')
                ->with('error', $e->getMessage());
        }

        return redirect()
            ->route('admin.recharges.index')
            ->with('success', 'تم اعتماد طلب الشحن بنجاح.');
    }

    public function reject(RejectRechargeRequest $request, RechargeRequest $recharge): RedirectResponse
    {
        try {
            $this->adminRechargeService->reject($recharge, $request->validated('reason'));
        } catch (InvalidArgumentException $e) {
            return redirect()
                ->route('admin.recharges.index')
                ->with('error', $e->getMessage());
        }

        return redirect()
            ->route('admin.recharges.index')
            ->with('success', 'تم رفض طلب الشحن.');
    }
}
