<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StorePackageRequest;
use App\Http\Requests\UpdatePackageRequest;
use App\Models\Package;
use Illuminate\Http\RedirectResponse;
use Illuminate\View\View;

class PackageWebController extends Controller
{
    public function index(): View
    {
        $packages = Package::query()->orderBy('name')->get();

        return view('admin.packages.index', [
            'packages' => $packages,
        ]);
    }

    public function create(): View
    {
        return view('admin.packages.form', [
            'package' => new Package([
                'is_active' => true,
                'profile_type' => 'vless',
                'profile_security' => 'reality',
                'profile_network' => 'tcp',
                'concurrent_connection_limit' => 1,
            ]),
            'mode' => 'create',
        ]);
    }

    public function store(StorePackageRequest $request): RedirectResponse
    {
        Package::query()->create($this->payload($request->validated()));

        return redirect()
            ->route('admin.packages.index')
            ->with('success', 'تم إنشاء الباقة.');
    }

    public function edit(Package $package): View
    {
        return view('admin.packages.form', [
            'package' => $package,
            'mode' => 'edit',
        ]);
    }

    public function update(UpdatePackageRequest $request, Package $package): RedirectResponse
    {
        $package->update($this->payload($request->validated()));

        return redirect()
            ->route('admin.packages.index')
            ->with('success', 'تم تحديث الباقة.');
    }

    public function destroy(Package $package): RedirectResponse
    {
        $package->delete();

        return redirect()
            ->route('admin.packages.index')
            ->with('success', 'تم حذف الباقة.');
    }

    /**
     * @param  array<string, mixed>  $validated
     * @return array<string, mixed>
     */
    private function payload(array $validated): array
    {
        $validated['is_active'] = (bool) ($validated['is_active'] ?? false);
        $validated['profile_allow_insecure'] = (bool) ($validated['profile_allow_insecure'] ?? false);

        return $validated;
    }
}
