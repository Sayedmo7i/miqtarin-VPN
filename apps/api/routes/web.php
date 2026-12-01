<?php

use App\Http\Controllers\Admin\RechargeWebController;
use Illuminate\Support\Facades\Route;

Route::get('/', function () {
    return view('welcome');
});

Route::middleware(['auth:sanctum', 'admin'])
    ->prefix('admin')
    ->name('admin.')
    ->group(function () {
        Route::get('recharges', [RechargeWebController::class, 'recharges'])
            ->name('recharges.index');
        Route::post('recharges/{recharge}/approve', [RechargeWebController::class, 'approve'])
            ->name('recharges.approve');
        Route::post('recharges/{recharge}/reject', [RechargeWebController::class, 'reject'])
            ->name('recharges.reject');
        Route::get('sms-logs', [RechargeWebController::class, 'smsLogs'])
            ->name('sms-logs.index');
    });
