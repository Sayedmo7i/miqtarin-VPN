<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreAppReleaseRequest;
use App\Http\Requests\UpdateAppReleaseRequest;
use App\Http\Resources\AppReleaseResource;
use App\Models\AppRelease;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AppReleaseController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $releases = AppRelease::query()
            ->orderByDesc('published_at')
            ->orderByDesc('id')
            ->get();

        return AppReleaseResource::collection($releases);
    }

    public function store(StoreAppReleaseRequest $request): JsonResponse
    {
        $release = AppRelease::query()
            ->create($request->validated())
            ->refresh();

        return (new AppReleaseResource($release))
            ->response()
            ->setStatusCode(201);
    }

    public function show(AppRelease $release): AppReleaseResource
    {
        return new AppReleaseResource($release);
    }

    public function update(UpdateAppReleaseRequest $request, AppRelease $release): AppReleaseResource
    {
        $release->update($request->validated());

        return new AppReleaseResource($release->fresh());
    }

    public function destroy(AppRelease $release): JsonResponse
    {
        $release->delete();

        return response()->json(null, 204);
    }
}
