<?php

namespace App\Http\Controllers;

use App\Http\Resources\EntitlementResource;
use App\Services\EntitlementService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EntitlementController extends Controller
{
    public function __construct(private readonly EntitlementService $entitlementService) {}

    public function index(Request $request): JsonResponse
    {
        $entitlements = $this->entitlementService->listForUser($request->user());

        return response()->json([
            'data' => EntitlementResource::collection($entitlements),
        ]);
    }
}
