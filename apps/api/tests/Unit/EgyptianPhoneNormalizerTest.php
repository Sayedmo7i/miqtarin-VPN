<?php

namespace Tests\Unit;

use App\Services\Phone\EgyptianPhoneNormalizer;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class EgyptianPhoneNormalizerTest extends TestCase
{
    private EgyptianPhoneNormalizer $normalizer;

    protected function setUp(): void
    {
        parent::setUp();
        $this->normalizer = new EgyptianPhoneNormalizer;
    }

    #[DataProvider('validPhoneProvider')]
    public function test_normalizes_various_inputs_to_e164(string $input, string $expectedE164, string $expectedLocal): void
    {
        $this->assertSame($expectedE164, $this->normalizer->toE164($input));
        $this->assertSame($expectedLocal, $this->normalizer->toLocalEg($input));
        $this->assertSame($expectedLocal, $this->normalizer->localFromE164($expectedE164));
    }

    /**
     * @return array<string, array{0: string, 1: string, 2: string}>
     */
    public static function validPhoneProvider(): array
    {
        return [
            'local with leading zero' => ['01012345678', '+201012345678', '01012345678'],
            'e164 with plus' => ['+201012345678', '+201012345678', '01012345678'],
            'country code without plus' => ['201012345678', '+201012345678', '01012345678'],
            'ten digits without zero' => ['1012345678', '+201012345678', '01012345678'],
            'with spaces and dashes' => ['010 1234-5678', '+201012345678', '01012345678'],
        ];
    }

    public function test_rejects_invalid_numbers(): void
    {
        $this->assertNull($this->normalizer->toE164('12345'));
        $this->assertNull($this->normalizer->toLocalEg('02012345678'));
    }
}
