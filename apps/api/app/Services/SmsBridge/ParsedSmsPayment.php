<?php

namespace App\Services\SmsBridge;

readonly class ParsedSmsPayment
{
    public function __construct(
        public int $amountEgp,
        public ?string $senderDetail,
        public string $referenceId,
    ) {}
}
