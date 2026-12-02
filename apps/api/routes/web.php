<?php

use App\Http\Controllers\Admin\AccountWebController;
use App\Http\Controllers\Admin\AuthWebController;
use App\Http\Controllers\Admin\DashboardWebController;
use App\Http\Controllers\Admin\PackageWebController;
use App\Http\Controllers\Admin\PanelSyncWebController;
use App\Http\Controllers\Admin\RechargeWebController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::prefix('admin')->name('admin.')->group(function () {
    Route::middleware('guest')->group(function () {
        Route::get('login', [AuthWebController::class, 'showLogin'])->name('login');
        Route::post('login', [AuthWebController::class, 'login'])
            ->middleware('throttle:admin-login')
            ->name('login.submit');
    });

    Route::post('logout', [AuthWebController::class, 'logout'])
        ->middleware('auth')
        ->name('logout');

    Route::middleware(['auth', 'admin'])->group(function () {
        Route::get('/', DashboardWebController::class)->name('dashboard');

        Route::get('recharges', [RechargeWebController::class, 'recharges'])
            ->name('recharges.index');
        Route::post('recharges/{recharge}/approve', [RechargeWebController::class, 'approve'])
            ->name('recharges.approve');
        Route::post('recharges/{recharge}/reject', [RechargeWebController::class, 'reject'])
            ->name('recharges.reject');

        Route::get('sms-logs', [RechargeWebController::class, 'smsLogs'])
            ->name('sms-logs.index');

        Route::get('packages', [PackageWebController::class, 'index'])->name('packages.index');
        Route::get('packages/create', [PackageWebController::class, 'create'])->name('packages.create');
        Route::post('packages', [PackageWebController::class, 'store'])->name('packages.store');
        Route::get('packages/{package}/edit', [PackageWebController::class, 'edit'])->name('packages.edit');
        Route::put('packages/{package}', [PackageWebController::class, 'update'])->name('packages.update');
        Route::delete('packages/{package}', [PackageWebController::class, 'destroy'])->name('packages.destroy');

        Route::get('accounts', [AccountWebController::class, 'index'])->name('accounts.index');
        Route::get('panel-sync', PanelSyncWebController::class)->name('panel-sync.index');
    });
});
