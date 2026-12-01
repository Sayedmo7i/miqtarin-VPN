<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePurchaseRequest;
use App\Http\Resources\EntitlementResource;
use App\Models\Package;
use App\Services\EntitlementService;
use Illuminate\Http\JsonResponse;

class StoreController extends Controller
{
    public function __construct(private readonly EntitlementService $entitlementService) {}

    public function purchase(StorePurchaseRequest $request): JsonResponse
    {
        $package = Package::query()->findOrFail($request->integer('package_id'));

        $entitlement = $this->entitlementService->purchase($request->user(), $package);
        $entitlement->load('package:id,name');

        return response()->json([
            'entitlement' => new EntitlementResource($entitlement),
        ], 201);
    }
}
