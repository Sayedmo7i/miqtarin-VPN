<?php

namespace App\Services\Wasender;

class FakeWasenderClient implements WasenderClient
{
    /** @var list<array{to: string, text: string}> */
    private array $sent = [];

    public function sendText(string $toE164, string $text): void
    {
        $this->sent[] = [
            'to' => $toE164,
            'text' => $text,
        ];
    }

    /**
     * @return list<array{to: string, text: string}>
     */
    public function sentMessages(): array
    {
        return $this->sent;
    }

    public function lastMessage(): ?array
    {
        if ($this->sent === []) {
            return null;
        }

        return $this->sent[array_key_last($this->sent)];
    }

    public function reset(): void
    {
        $this->sent = [];
    }
}
