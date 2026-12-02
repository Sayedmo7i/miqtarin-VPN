<?php

namespace Tests\Unit;

use App\Services\Wasender\HttpWasenderClient;
use Illuminate\Support\Facades\Http;
use RuntimeException;
use Tests\TestCase;

class HttpWasenderClientTest extends TestCase
{
    public function test_send_text_posts_bearer_json_to_configured_url(): void
    {
        config([
            'wasender.api_key' => 'test-wasender-key',
            'wasender.api_url' => 'https://www.wasenderapi.com/api/send-message',
        ]);

        Http::fake([
            'https://www.wasenderapi.com/api/send-message' => Http::response(['success' => true], 200),
        ]);

        $client = new HttpWasenderClient;
        $client->sendText('+201012345678', 'Your MUQTAREN VPN verification code is 123456.');

        Http::assertSent(function ($request): bool {
            return $request->url() === 'https://www.wasenderapi.com/api/send-message'
                && $request->hasHeader('Authorization', 'Bearer test-wasender-key')
                && $request['to'] === '+201012345678'
                && $request['text'] === 'Your MUQTAREN VPN verification code is 123456.';
        });
    }

    public function test_send_text_requires_api_key(): void
    {
        config(['wasender.api_key' => '']);

        $this->expectException(RuntimeException::class);
        $this->expectExceptionMessage('WASENDER_API_KEY is not configured.');

        (new HttpWasenderClient)->sendText('+201012345678', 'hi');
    }

    public function test_send_text_wraps_http_failures_without_leaking_key(): void
    {
        config([
            'wasender.api_key' => 'secret-key-should-not-appear',
            'wasender.api_url' => 'https://www.wasenderapi.com/api/send-message',
        ]);

        Http::fake([
            'https://www.wasenderapi.com/api/send-message' => Http::response(['error' => 'unauthorized'], 401),
        ]);

        try {
            (new HttpWasenderClient)->sendText('+201012345678', 'hi');
            $this->fail('Expected RuntimeException');
        } catch (RuntimeException $e) {
            $this->assertStringContainsString('Wasender send-message failed', $e->getMessage());
            $this->assertStringNotContainsString('secret-key-should-not-appear', $e->getMessage());
        }
    }
}
