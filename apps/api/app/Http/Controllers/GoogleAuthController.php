<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Services\Auth\GoogleAccountService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Laravel\Socialite\Facades\Socialite;
use Symfony\Component\HttpFoundation\RedirectResponse;

class GoogleAuthController extends Controller
{
    public function redirect(Request $request): JsonResponse
    {
        $redirectUri = $this->validatedRedirectUri($request);

        $driver = Socialite::driver('google')->stateless();

        if ($redirectUri !== null) {
            $driver->redirectUrl($redirectUri);
        }

        /** @var RedirectResponse $redirect */
        $redirect = $driver->redirect();

        return response()->json([
            'url' => $redirect->getTargetUrl(),
        ]);
    }

    public function callback(Request $request, GoogleAccountService $googleAccounts): JsonResponse
    {
        $redirectUri = $this->validatedRedirectUri($request);

        $driver = Socialite::driver('google')->stateless();

        if ($redirectUri !== null) {
            $driver->redirectUrl($redirectUri);
        }

        $googleUser = $driver->user();
        $user = $googleAccounts->resolve($googleUser);
        $token = $user->createToken('api', ['customer'])->plainTextToken;

        return response()->json([
            'user' => $this->accountPayload($user),
            'token' => $token,
        ]);
    }

    private function validatedRedirectUri(Request $request): ?string
    {
        if (! $request->exists('redirect_uri')) {
            return null;
        }

        $redirectUri = $request->input('redirect_uri');

        if (! is_string($redirectUri) || $redirectUri === '' || ! in_array($redirectUri, $this->allowedRedirectUris(), true)) {
            throw ValidationException::withMessages([
                'redirect_uri' => ['The provided redirect_uri is not allowed.'],
            ]);
        }

        return $redirectUri;
    }

    /**
     * @return list<string>
     */
    private function allowedRedirectUris(): array
    {
        $configured = config('services.google.allowed_redirect_uris', []);

        if (is_string($configured)) {
            $configured = explode(',', $configured);
        }

        if (! is_array($configured)) {
            return [];
        }

        return array_values(array_filter(array_map(
            static fn (mixed $uri): string => is_string($uri) ? trim($uri) : '',
            $configured,
        )));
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
