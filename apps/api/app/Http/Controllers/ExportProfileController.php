<?php

namespace App\Http\Controllers;

use App\Services\ExportProfileService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ExportProfileController extends Controller
{
    public function __construct(private readonly ExportProfileService $exportProfileService) {}

    public function show(Request $request): JsonResponse
    {
        $exportProfile = $this->exportProfileService->exportForUser($request->user());

        return response()->json([
            'export_profile' => $exportProfile,
            'format' => 'vless',
        ]);
    }
}
