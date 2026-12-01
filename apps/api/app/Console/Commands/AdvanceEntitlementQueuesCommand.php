<?php

namespace App\Console\Commands;

use App\Services\EntitlementService;
use Illuminate\Console\Command;

class AdvanceEntitlementQueuesCommand extends Command
{
    protected $signature = 'entitlements:advance-queue';

    protected $description = 'Close ended Active entitlements and promote the next Queued entitlement per user';

    public function handle(EntitlementService $entitlementService): int
    {
        $advanced = $entitlementService->processEndedActiveEntitlements();

        $this->info("Promoted {$advanced} queued entitlement(s).");

        return self::SUCCESS;
    }
}
