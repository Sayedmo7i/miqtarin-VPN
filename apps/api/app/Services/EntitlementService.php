<?php

namespace App\Services;

use App\Exceptions\PackageNotPurchasableException;
use App\Models\Entitlement;
use App\Models\Package;
use App\Models\User;
use App\Services\Panel\UserPanelSyncService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;

class EntitlementService
{
    public function __construct(
        private readonly WalletService $walletService,
        private readonly UserPanelSyncService $panelSync,
    ) {}

    public function purchase(User $user, Package $package): Entitlement
    {
        if (! $package->is_active) {
            throw PackageNotPurchasableException::inactiveOrMissing();
        }

        $entitlement = DB::transaction(function () use ($user, $package): Entitlement {
            $this->walletService->debit(
                $user,
                $package->price_egp,
                "purchase:package:{$package->id}",
            );

            $hasActive = Entitlement::query()
                ->where('user_id', $user->id)
                ->where('status', Entitlement::STATUS_ACTIVE)
                ->lockForUpdate()
                ->exists();

            if (! $hasActive) {
                return $this->createActiveEntitlement($user, $package);
            }

            $nextPosition = (int) Entitlement::query()
                ->where('user_id', $user->id)
                ->where('status', Entitlement::STATUS_QUEUED)
                ->lockForUpdate()
                ->max('queue_position');

            return Entitlement::query()->create([
                'user_id' => $user->id,
                'package_id' => $package->id,
                'status' => Entitlement::STATUS_QUEUED,
                'starts_at' => null,
                'ends_at' => null,
                'duration_days' => $package->duration_days,
                'traffic_quota_gb' => $package->traffic_quota_gb,
                'traffic_used_gb' => 0,
                'traffic_exhausted' => false,
                'queue_position' => $nextPosition + 1,
            ]);
        });

        if ($entitlement->isActive()) {
            $entitlement->load('package');
            $this->panelSync->syncActiveEntitlement($user->fresh(), $entitlement);
        }

        return $entitlement;
    }

    /**
     * @return Collection<int, Entitlement>
     */
    public function listForUser(User $user): Collection
    {
        return Entitlement::query()
            ->with('package:id,name,price_egp')
            ->where('user_id', $user->id)
            ->orderByRaw("CASE status
                WHEN 'active' THEN 0
                WHEN 'queued' THEN 1
                WHEN 'exhausted' THEN 2
                WHEN 'expired' THEN 3
                ELSE 4 END")
            ->orderBy('queue_position')
            ->orderByDesc('id')
            ->get();
    }

    public function advanceQueue(User $user): ?Entitlement
    {
        $result = DB::transaction(function () use ($user): array {
            $active = Entitlement::query()
                ->where('user_id', $user->id)
                ->where('status', Entitlement::STATUS_ACTIVE)
                ->lockForUpdate()
                ->first();

            if ($active !== null) {
                if (! $this->activeEntitlementShouldEnd($active)) {
                    return ['entitlement' => null, 'sync_panel' => false];
                }

                $this->closeActiveEntitlement($active);
            }

            $next = Entitlement::query()
                ->where('user_id', $user->id)
                ->where('status', Entitlement::STATUS_QUEUED)
                ->orderBy('queue_position')
                ->lockForUpdate()
                ->first();

            if ($next === null) {
                return ['entitlement' => null, 'sync_panel' => $active !== null];
            }

            return [
                'entitlement' => $this->activateQueuedEntitlement($next),
                'sync_panel' => true,
            ];
        });

        if ($result['sync_panel']) {
            $this->syncPanelForUser($user->fresh());
        }

        return $result['entitlement'];
    }

    private function syncPanelForUser(User $user): void
    {
        $active = Entitlement::query()
            ->where('user_id', $user->id)
            ->where('status', Entitlement::STATUS_ACTIVE)
            ->with('package')
            ->first();

        $this->panelSync->syncActiveEntitlement($user, $active);
    }

    public function markTrafficExhausted(Entitlement $entitlement): void
    {
        if ($entitlement->status !== Entitlement::STATUS_ACTIVE) {
            return;
        }

        DB::transaction(function () use ($entitlement): void {
            $entitlement = Entitlement::query()
                ->whereKey($entitlement->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($entitlement->status !== Entitlement::STATUS_ACTIVE) {
                return;
            }

            $entitlement->traffic_exhausted = true;
            $entitlement->save();

            $user = $entitlement->user;
            $this->advanceQueue($user);
        });
    }

    public function processEndedActiveEntitlements(?Carbon $asOf = null): int
    {
        $asOf ??= now();

        $userIds = Entitlement::query()
            ->where('status', Entitlement::STATUS_ACTIVE)
            ->where(function ($query) use ($asOf): void {
                $query->where('ends_at', '<=', $asOf)
                    ->orWhere('traffic_exhausted', true);
            })
            ->pluck('user_id')
            ->unique();

        $advanced = 0;

        foreach ($userIds as $userId) {
            $user = User::query()->find($userId);
            if ($user === null) {
                continue;
            }

            if ($this->advanceQueue($user) !== null) {
                $advanced++;
            }
        }

        return $advanced;
    }

    private function createActiveEntitlement(User $user, Package $package): Entitlement
    {
        $startsAt = now();

        return Entitlement::query()->create([
            'user_id' => $user->id,
            'package_id' => $package->id,
            'status' => Entitlement::STATUS_ACTIVE,
            'starts_at' => $startsAt,
            'ends_at' => $startsAt->copy()->addDays($package->duration_days),
            'duration_days' => $package->duration_days,
            'traffic_quota_gb' => $package->traffic_quota_gb,
            'traffic_used_gb' => 0,
            'traffic_exhausted' => false,
            'queue_position' => null,
        ]);
    }

    private function activateQueuedEntitlement(Entitlement $entitlement): Entitlement
    {
        $startsAt = now();

        $entitlement->status = Entitlement::STATUS_ACTIVE;
        $entitlement->starts_at = $startsAt;
        $entitlement->ends_at = $startsAt->copy()->addDays($entitlement->duration_days);
        $entitlement->queue_position = null;
        $entitlement->traffic_used_gb = 0;
        $entitlement->traffic_exhausted = false;
        $entitlement->save();

        return $entitlement->fresh();
    }

    private function activeEntitlementShouldEnd(Entitlement $entitlement): bool
    {
        if ($entitlement->traffic_exhausted) {
            return true;
        }

        return $entitlement->ends_at !== null && $entitlement->ends_at->lte(now());
    }

    private function closeActiveEntitlement(Entitlement $entitlement): void
    {
        $entitlement->status = $entitlement->traffic_exhausted
            ? Entitlement::STATUS_EXHAUSTED
            : Entitlement::STATUS_EXPIRED;
        $entitlement->save();
    }
}
