<?php

namespace App\Services\Panel;

use App\Models\Entitlement;
use App\Models\User;
use App\Support\LogRedactor;
use Illuminate\Http\Client\RequestException;
use Illuminate\Http\Client\Response;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class MarzbanPanelGateway implements PanelGateway
{
    private ?string $cachedToken = null;

    public function syncActiveEntitlement(User $user, ?Entitlement $entitlement): void
    {
        $marzbanUsername = $user->ensureMarzbanUsername();
        $payload = MarzbanUserPayloadBuilder::build(
            $user,
            $marzbanUsername,
            $entitlement,
            config('marzban.default_inbounds', []),
        );

        $token = $this->adminToken();
        $baseUrl = $this->baseUrl();

        $response = Http::withToken($token)
            ->acceptJson()
            ->withOptions(['verify' => config('marzban.verify_ssl', true)])
            ->put("{$baseUrl}/api/user/{$marzbanUsername}", $payload);

        if ($response->status() === 404) {
            $response = Http::withToken($token)
                ->acceptJson()
                ->withOptions(['verify' => config('marzban.verify_ssl', true)])
                ->post("{$baseUrl}/api/user", $payload);
        }

        try {
            $response->throw();
        } catch (RequestException $e) {
            $body = LogRedactor::redactString($response->body());
            Log::warning('Marzban syncActiveEntitlement failed', [
                'marzban_username' => $marzbanUsername,
                'status' => $response->status(),
                'body' => $body,
            ]);

            throw new RuntimeException(
                'Marzban syncActiveEntitlement failed: '.$body,
                previous: $e,
            );
        }

        $this->persistVlessUuidFromResponse($user, $response);
    }

    private function persistVlessUuidFromResponse(User $user, Response $response): void
    {
        $vlessId = data_get($response->json(), 'proxies.vless.id');

        if (! is_string($vlessId) || $vlessId === '') {
            return;
        }

        if ($user->marzban_vless_uuid === $vlessId) {
            return;
        }

        $user->forceFill(['marzban_vless_uuid' => $vlessId])->save();
    }

    private function baseUrl(): string
    {
        $baseUrl = config('marzban.base_url');

        if ($baseUrl === null || $baseUrl === '') {
            throw new RuntimeException('MARZBAN_BASE_URL is not configured.');
        }

        return $baseUrl;
    }

    private function adminToken(): string
    {
        if ($this->cachedToken !== null) {
            return $this->cachedToken;
        }

        $username = config('marzban.admin_user');
        $password = config('marzban.admin_password');

        if ($username === null || $username === '' || $password === null || $password === '') {
            throw new RuntimeException('MARZBAN_ADMIN_USER and MARZBAN_ADMIN_PASS must be configured.');
        }

        $response = Http::asForm()
            ->acceptJson()
            ->withOptions(['verify' => config('marzban.verify_ssl', true)])
            ->post($this->baseUrl().'/api/admin/token', [
                'username' => $username,
                'password' => $password,
                'grant_type' => 'password',
                'scope' => '',
                'client_id' => '',
                'client_secret' => '',
            ]);

        try {
            $response->throw();
        } catch (RequestException $e) {
            $body = LogRedactor::redactString($response->body());
            Log::warning('Marzban admin token request failed', [
                'status' => $response->status(),
                'body' => $body,
            ]);

            throw new RuntimeException(
                'Marzban admin token request failed: '.$body,
                previous: $e,
            );
        }

        $token = $response->json('access_token');

        if (! is_string($token) || $token === '') {
            throw new RuntimeException('Marzban admin token response missing access_token.');
        }

        $this->cachedToken = $token;

        return $token;
    }
}
