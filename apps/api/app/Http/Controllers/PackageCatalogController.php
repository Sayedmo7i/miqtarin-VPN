<?php

namespace App\Http\Controllers;

use App\Http\Resources\PackageCatalogResource;
use App\Models\Package;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class PackageCatalogController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        $packages = Package::query()
            ->where('is_active', true)
            ->orderBy('price_egp')
            ->orderBy('name')
            ->get();

        return PackageCatalogResource::collection($packages);
    }
}
