<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\RejectRechargeRequest;
use App\Http\Resources\AdminRechargeRequestResource;
use App\Models\RechargeRequest;
use App\Services\Admin\AdminRechargeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use InvalidArgumentException;

class RechargeController extends Controller
{
    public function __construct(
        private readonly AdminRechargeService $adminRechargeService,
    ) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $status = $request->query('status', RechargeRequest::STATUS_PENDING);

        $recharges = RechargeRequest::query()
            ->with('user')
            ->when(
                is_string($status) && $status !== '',
                fn ($query) => $query->where('status', $status),
            )
            ->latest()
            ->get();

        return AdminRechargeRequestResource::collection($recharges);
    }

    public function approve(RechargeRequest $recharge): JsonResponse
    {
        try {
            $result = $this->adminRechargeService->manualApprove($recharge);
        } catch (InvalidArgumentException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        return response()->json([
            'data' => new AdminRechargeRequestResource($result['recharge']->loadMissing('user')),
            'credited' => $result['credited'],
            'already_processed' => $result['already_processed'],
        ]);
    }

    public function reject(RejectRechargeRequest $request, RechargeRequest $recharge): JsonResponse
    {
        try {
            $result = $this->adminRechargeService->reject(
                $recharge,
                $request->validated('reason'),
            );
        } catch (InvalidArgumentException $e) {
            return response()->json(['message' => $e->getMessage()], 422);
        }

        return response()->json([
            'data' => new AdminRechargeRequestResource($result['recharge']->loadMissing('user')),
            'already_processed' => $result['already_processed'],
        ]);
    }
}
