<?php

namespace App\Providers;

use App\Services\Panel\FakePanelGateway;
use App\Services\Panel\MarzbanPanelGateway;
use App\Services\Panel\PanelGateway;
use App\Services\Wasender\FakeWasenderClient;
use App\Services\Wasender\HttpWasenderClient;
use App\Services\Wasender\WasenderClient;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // Live path: HttpWasenderClient + MarzbanPanelGateway for every non-test env
        // (local/staging/production). PHPUnit uses fakes only. See docs/ops/wasender-otp.md.
        if ($this->app->environment('testing')) {
            $this->app->singleton(FakeWasenderClient::class, fn () => new FakeWasenderClient);
            $this->app->bind(WasenderClient::class, fn ($app) => $app->make(FakeWasenderClient::class));

            $this->app->singleton(FakePanelGateway::class, fn () => new FakePanelGateway);
            $this->app->bind(PanelGateway::class, fn ($app) => $app->make(FakePanelGateway::class));
        } else {
            $this->app->singleton(WasenderClient::class, HttpWasenderClient::class);
            $this->app->singleton(PanelGateway::class, MarzbanPanelGateway::class);
        }
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        RateLimiter::for('admin-login', function (Request $request): Limit {
            $key = mb_strtolower(trim((string) $request->input('username'))).'|'.$request->ip();

            return Limit::perMinute(5)->by($key);
        });

        RateLimiter::for('api-login', function (Request $request): Limit {
            $key = mb_strtolower(trim((string) $request->input('username'))).'|'.$request->ip();

            return Limit::perMinute(15)->by($key);
        });

        RateLimiter::for('public-catalog', function (Request $request): Limit {
            return Limit::perMinute(60)->by($request->ip());
        });

        RateLimiter::for('recharges', function (Request $request): Limit {
            $identifier = $request->user()?->id ?? $request->ip();

            return Limit::perMinute(10)->by((string) $identifier);
        });

        RateLimiter::for('export-profile', function (Request $request): Limit {
            $identifier = $request->user()?->id ?? $request->ip();

            return Limit::perMinute(20)->by((string) $identifier);
        });
    }
}
