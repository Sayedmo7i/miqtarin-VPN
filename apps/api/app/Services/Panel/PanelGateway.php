<?php

namespace App\Services\Panel;

use App\Models\Entitlement;
use App\Models\User;

interface PanelGateway
{
    /**
     * Apply the user's current Active Entitlement to the VPN panel (ADR 0014).
     * When {@see $entitlement} is null, the panel user should reflect no active package.
     */
    public function syncActiveEntitlement(User $user, ?Entitlement $entitlement): void;
}
