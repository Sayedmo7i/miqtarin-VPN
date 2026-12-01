<?php

namespace App\Services\Wasender;

interface WasenderClient
{
    public function sendText(string $toE164, string $text): void;
}
