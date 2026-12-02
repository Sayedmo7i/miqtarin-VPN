<?php

namespace App\Http\Controllers;

use App\Http\Resources\PublicAppReleaseResource;
use App\Http\Resources\PublicPackageResource;
use App\Models\AppRelease;
use App\Models\Package;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class PublicCatalogController extends Controller
{
    public function packages(): AnonymousResourceCollection
    {
        $packages = Package::query()
            ->where('is_active', true)
            ->orderBy('price_egp')
            ->orderBy('name')
            ->get();

        return PublicPackageResource::collection($packages);
    }

    public function releases(Request $request): JsonResponse
    {
        $latest = [];

        foreach (AppRelease::PLATFORMS as $platform) {
            $release = AppRelease::query()
                ->active()
                ->where('platform', $platform)
                ->orderByDesc('published_at')
                ->orderByDesc('id')
                ->first();

            $latest[$platform] = $release !== null
                ? (new PublicAppReleaseResource($release))->resolve($request)
                : null;
        }

        $history = AppRelease::query()
            ->active()
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->limit(20)
            ->get();

        return response()->json([
            'latest' => $latest,
            'history' => PublicAppReleaseResource::collection($history)->resolve($request),
        ]);
    }
}
