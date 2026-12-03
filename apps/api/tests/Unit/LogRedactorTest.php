<?php

namespace Tests\Unit;

use App\Support\LogRedactor;
use Tests\TestCase;

class LogRedactorTest extends TestCase
{
    public function test_redacts_query_secret_and_bearer_tokens(): void
    {
        $url = '/webhooks/sms-payment?gateway=vodafone_cash&secret=super-secret-value';
        $this->assertStringContainsString('secret=[REDACTED]', LogRedactor::redactString($url));
        $this->assertStringNotContainsString('super-secret-value', LogRedactor::redactString($url));

        $auth = 'Bearer sk_live_abcdef123456';
        $this->assertSame('Bearer [REDACTED]', LogRedactor::redactString($auth));
    }

    public function test_redacts_sensitive_array_keys(): void
    {
        $redacted = LogRedactor::redactArray([
            'gateway_code' => 'vodafone_cash',
            'secret' => 'plain-secret',
            'nested' => [
                'webhook_secret' => 'nested-secret',
                'ok' => 'visible',
            ],
        ]);

        $this->assertSame('vodafone_cash', $redacted['gateway_code']);
        $this->assertSame('[REDACTED]', $redacted['secret']);
        $this->assertSame('[REDACTED]', $redacted['nested']['webhook_secret']);
        $this->assertSame('visible', $redacted['nested']['ok']);
    }
}
