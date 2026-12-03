<?php

use App\Http\Controllers\Admin\AccountController as AdminAccountController;
use App\Http\Controllers\Admin\AppReleaseController as AdminAppReleaseController;
use App\Http\Controllers\Admin\AuthController as AdminAuthController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\OpsController as AdminOpsController;
use App\Http\Controllers\Admin\PackageController as AdminPackageController;
use App\Http\Controllers\Admin\RechargeController as AdminRechargeController;
use App\Http\Controllers\Admin\SmsLogController as AdminSmsLogController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\EntitlementController;
use App\Http\Controllers\ExportProfileController;
use App\Http\Controllers\GoogleAuthController;
use App\Http\Controllers\MeEmailController;
use App\Http\Controllers\MePhoneController;
use App\Http\Controllers\PackageCatalogController;
use App\Http\Controllers\PaymentGatewayController;
use App\Http\Controllers\PublicCatalogController;
use App\Http\Controllers\RechargeController;
use App\Http\Controllers\StoreController;
use App\Http\Controllers\WalletController;
use Illuminate\Support\Facades\Route;

Route::get('/health', function () {
    return response()->json([
        'status' => 'ok',
        'service' => 'muqtaren-vpn',
    ]);
});

Route::middleware('throttle:public-catalog')
    ->prefix('public')
    ->group(function () {
        Route::get('/packages', [PublicCatalogController::class, 'packages']);
        Route::get('/releases', [PublicCatalogController::class, 'releases']);
    });

Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:api-login');
Route::get('/auth/google/redirect', [GoogleAuthController::class, 'redirect']);
Route::get('/auth/google/callback', [GoogleAuthController::class, 'callback']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::patch('/me/email', [MeEmailController::class, 'update']);
    Route::put('/me/email', [MeEmailController::class, 'update']);
    Route::post('/me/phone/request-otp', [MePhoneController::class, 'requestOtp']);
    Route::post('/me/phone/verify-otp', [MePhoneController::class, 'verifyOtp']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/packages', [PackageCatalogController::class, 'index']);
    Route::get('/payment-gateways', [PaymentGatewayController::class, 'index']);
    Route::get('/wallet', [WalletController::class, 'show']);
    Route::get('/recharges', [RechargeController::class, 'index']);
    Route::post('/recharges', [RechargeController::class, 'store'])->middleware('throttle:recharges');
    Route::post('/store/purchase', [StoreController::class, 'purchase']);
    Route::get('/entitlements', [EntitlementController::class, 'index']);
    Route::get('/export-profile', [ExportProfileController::class, 'show'])->middleware('throttle:export-profile');
    Route::get('/entitlements/active/export', [ExportProfileController::class, 'show'])->middleware('throttle:export-profile');
});

Route::post('/admin/auth/login', [AdminAuthController::class, 'login'])
    ->middleware('throttle:admin-login');

Route::middleware(['auth:sanctum', 'admin', 'abilities:admin'])
    ->prefix('admin')
    ->group(function () {
        Route::post('auth/logout', [AdminAuthController::class, 'logout']);
        Route::get('dashboard', AdminDashboardController::class);
        Route::get('accounts', [AdminAccountController::class, 'index']);
        Route::apiResource('packages', AdminPackageController::class);
        Route::apiResource('releases', AdminAppReleaseController::class);
        Route::get('recharges', [AdminRechargeController::class, 'index']);
        Route::post('recharges/{recharge}/approve', [AdminRechargeController::class, 'approve']);
        Route::post('recharges/{recharge}/reject', [AdminRechargeController::class, 'reject']);
        Route::get('sms-logs', [AdminSmsLogController::class, 'index']);
        Route::get('ops/sms-bridge', [AdminOpsController::class, 'smsBridge']);
        Route::get('ops/panel-sync', [AdminOpsController::class, 'panelSync']);
    });
