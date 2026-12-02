<?php

namespace App\Services\Panel;

use App\Models\Entitlement;
use App\Models\User;

class FakePanelGateway implements PanelGateway
{
    /** @var list<array{user_id: int, entitlement_id: int|null, marzban_username: string, payload: array<string, mixed>}> */
    private array $syncs = [];

    private ?\Throwable $nextFailure = null;

    public function failNextSync(\Throwable $throwable): void
    {
        $this->nextFailure = $throwable;
    }

    public function syncActiveEntitlement(User $user, ?Entitlement $entitlement): void
    {
        if ($this->nextFailure !== null) {
            $failure = $this->nextFailure;
            $this->nextFailure = null;

            throw $failure;
        }
        $marzbanUsername = $user->ensureMarzbanUsername();

        $this->syncs[] = [
            'user_id' => $user->id,
            'entitlement_id' => $entitlement?->id,
            'marzban_username' => $marzbanUsername,
            'payload' => MarzbanUserPayloadBuilder::build(
                $user,
                $marzbanUsername,
                $entitlement,
                config('marzban.default_inbounds', []),
            ),
        ];
    }

    /**
     * @return list<array{user_id: int, entitlement_id: int|null, marzban_username: string, payload: array<string, mixed>}>
     */
    public function syncCalls(): array
    {
        return $this->syncs;
    }

    public function lastSync(): ?array
    {
        if ($this->syncs === []) {
            return null;
        }

        return $this->syncs[array_key_last($this->syncs)];
    }

    public function reset(): void
    {
        $this->syncs = [];
    }
}
