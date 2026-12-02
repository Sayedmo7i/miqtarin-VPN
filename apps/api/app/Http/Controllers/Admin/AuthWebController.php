<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\View\View;

class AuthWebController extends Controller
{
    public function showLogin(): View|RedirectResponse
    {
        if (Auth::check() && Auth::user()?->is_admin) {
            return redirect()->route('admin.dashboard');
        }

        return view('admin.login');
    }

    public function login(LoginRequest $request): RedirectResponse
    {
        $username = $request->validated('username');
        $user = User::query()->where('username', $username)->first();

        if ($user === null || ! Hash::check($request->validated('password'), $user->password)) {
            Log::warning('admin.login.failed', [
                'username' => $username,
                'ip' => $request->ip(),
            ]);

            return back()
                ->withInput($request->only('username'))
                ->withErrors(['username' => __('auth.failed')]);
        }

        if (! $user->is_admin) {
            Log::warning('admin.login.denied_non_admin', [
                'user_id' => $user->id,
                'ip' => $request->ip(),
            ]);

            return back()
                ->withInput($request->only('username'))
                ->withErrors(['username' => __('auth.failed')]);
        }

        Auth::login($user, $request->boolean('remember'));
        $request->session()->regenerate();

        Log::info('admin.login.succeeded', [
            'user_id' => $user->id,
            'ip' => $request->ip(),
        ]);

        return redirect()->intended(route('admin.dashboard'));
    }

    public function logout(Request $request): RedirectResponse
    {
        Log::info('admin.logout', [
            'user_id' => $request->user()?->id,
            'ip' => $request->ip(),
        ]);

        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('admin.login');
    }
}
