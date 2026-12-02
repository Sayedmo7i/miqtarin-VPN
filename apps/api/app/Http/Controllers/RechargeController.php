<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreRechargeRequest;
use App\Http\Resources\RechargeRequestResource;
use App\Models\RechargeRequest;
use App\Services\SmsBridge\RechargeRequestService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class RechargeController extends Controller
{
    public function __construct(
        private readonly RechargeRequestService $rechargeService,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $recharges = RechargeRequest::query()
            ->where('user_id', $request->user()->id)
            ->latest('id')
            ->get();

        return response()->json([
            'data' => RechargeRequestResource::collection($recharges),
        ]);
    }

    public function store(StoreRechargeRequest $request): JsonResponse
    {
        $result = $this->rechargeService->createForUser(
            $request->user(),
            $request->validated(),
        );

        return response()->json([
            'recharge' => new RechargeRequestResource($result['recharge']),
            'auto_approved' => $result['auto_approved'],
        ], 201);
    }
}
