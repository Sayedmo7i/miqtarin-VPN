<?php

namespace App\Services\Admin;

use App\Models\RechargeRequest;
use App\Models\WalletTransaction;
use App\Services\WalletService;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class AdminRechargeService
{
    public function __construct(
        private readonly WalletService $walletService,
    ) {}

    /**
     * @return array{recharge: RechargeRequest, credited: bool, already_processed: bool}
     */
    public function manualApprove(RechargeRequest $recharge): array
    {
        return DB::transaction(function () use ($recharge): array {
            $locked = RechargeRequest::query()
                ->whereKey($recharge->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($locked->status === RechargeRequest::STATUS_APPROVED) {
                return [
                    'recharge' => $locked,
                    'credited' => false,
                    'already_processed' => true,
                ];
            }

            if ($locked->status === RechargeRequest::STATUS_REJECTED) {
                throw new InvalidArgumentException('Cannot approve a rejected recharge request.');
            }

            $walletReference = sprintf('recharge:%d:manual', $locked->id);

            if (! $this->walletCreditExists($locked->user_id, $walletReference)) {
                $this->walletService->credit($locked->user, $locked->amount_egp, $walletReference);
                $credited = true;
            } else {
                $credited = false;
            }

            $locked->status = RechargeRequest::STATUS_APPROVED;
            $locked->payment_intent_id = sprintf('manual:%d', $locked->id);
            $locked->processed_at = now();
            $locked->save();

            return [
                'recharge' => $locked->fresh(),
                'credited' => $credited,
                'already_processed' => false,
            ];
        });
    }

    /**
     * @return array{recharge: RechargeRequest, already_processed: bool}
     */
    public function reject(RechargeRequest $recharge, string $reason): array
    {
        return DB::transaction(function () use ($recharge, $reason): array {
            $locked = RechargeRequest::query()
                ->whereKey($recharge->id)
                ->lockForUpdate()
                ->firstOrFail();

            if ($locked->status === RechargeRequest::STATUS_REJECTED) {
                return [
                    'recharge' => $locked,
                    'already_processed' => true,
                ];
            }

            if ($locked->status === RechargeRequest::STATUS_APPROVED) {
                throw new InvalidArgumentException('Cannot reject an approved recharge request.');
            }

            $locked->status = RechargeRequest::STATUS_REJECTED;
            $locked->notes = $reason;
            $locked->processed_at = now();
            $locked->save();

            return [
                'recharge' => $locked->fresh(),
                'already_processed' => false,
            ];
        });
    }

    private function walletCreditExists(int $userId, string $reference): bool
    {
        return WalletTransaction::query()
            ->where('reference', $reference)
            ->where('type', WalletTransaction::TYPE_CREDIT)
            ->whereHas('wallet', fn ($query) => $query->where('user_id', $userId))
            ->exists();
    }
}
