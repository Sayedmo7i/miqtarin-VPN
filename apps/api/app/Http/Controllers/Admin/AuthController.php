<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpFoundation\Response;

class AuthController extends Controller
{
    public function login(LoginRequest $request): JsonResponse
    {
        $username = $request->validated('username');
        $user = User::query()->where('username', $username)->first();

        if ($user === null || $user->password === null || ! Hash::check($request->validated('password'), $user->password)) {
            Log::warning('admin.api_login.failed', [
                'username' => $username,
                'ip' => $request->ip(),
            ]);

            throw ValidationException::withMessages([
                'username' => [__('auth.failed')],
            ]);
        }

        if (! $user->is_admin) {
            Log::warning('admin.api_login.denied_non_admin', [
                'user_id' => $user->id,
                'ip' => $request->ip(),
            ]);

            return response()->json([
                'message' => 'Forbidden.',
            ], Response::HTTP_FORBIDDEN);
        }

        $token = $user->createToken('admin-api', ['admin'])->plainTextToken;

        Log::info('admin.api_login.succeeded', [
            'user_id' => $user->id,
            'ip' => $request->ip(),
        ]);

        return response()->json([
            'user' => [
                'id' => $user->id,
                'username' => $user->username,
                'is_admin' => true,
                'created_at' => $user->created_at,
            ],
            'token' => $token,
        ]);
    }

    public function logout(Request $request): JsonResponse
    {
        Log::info('admin.api_logout', [
            'user_id' => $request->user()?->id,
            'ip' => $request->ip(),
        ]);

        $request->user()?->currentAccessToken()?->delete();

        return response()->json([
            'message' => 'Logged out.',
        ]);
    }
}
