<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\Auth\GoogleAccountService;
use Illuminate\Http\JsonResponse;
use Laravel\Socialite\Facades\Socialite;
use Symfony\Component\HttpFoundation\RedirectResponse;

class GoogleAuthController extends Controller
{
    public function redirect(): JsonResponse
    {
        /** @var RedirectResponse $redirect */
        $redirect = Socialite::driver('google')->stateless()->redirect();

        return response()->json([
            'url' => $redirect->getTargetUrl(),
        ]);
    }

    public function callback(GoogleAccountService $googleAccounts): JsonResponse
    {
        $googleUser = Socialite::driver('google')->stateless()->user();
        $user = $googleAccounts->resolve($googleUser);
        $token = $user->createToken('api')->plainTextToken;

        return response()->json([
            'user' => $this->accountPayload($user),
            'token' => $token,
        ]);
    }

    /**
     * @return array<string, mixed>
     */
    private function accountPayload(User $user): array
    {
        return [
            'id' => $user->id,
            'username' => $user->username,
            'created_at' => $user->created_at,
        ];
    }
}
