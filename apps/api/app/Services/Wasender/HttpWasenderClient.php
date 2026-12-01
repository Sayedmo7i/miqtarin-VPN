<?php

namespace App\Services\Wasender;

use App\Support\LogRedactor;
use Illuminate\Http\Client\RequestException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class HttpWasenderClient implements WasenderClient
{
    public function sendText(string $toE164, string $text): void
    {
        $apiKey = config('wasender.api_key');

        if ($apiKey === null || $apiKey === '') {
            throw new RuntimeException('WASENDER_API_KEY is not configured.');
        }

        $response = Http::withToken($apiKey)
            ->acceptJson()
            ->post(config('wasender.api_url'), [
                'to' => $toE164,
                'text' => $text,
            ]);

        try {
            $response->throw();
        } catch (RequestException $e) {
            Log::warning('Wasender send-message failed', [
                'to' => $toE164,
                'status' => $response->status(),
                'body' => LogRedactor::redactString($response->body()),
            ]);

            throw new RuntimeException(
                'Wasender send-message failed: '.LogRedactor::redactString($response->body()),
                previous: $e,
            );
        }
    }
}
