<?php

namespace App\Services;

use App\Exceptions\InsufficientWalletBalanceException;
use App\Models\User;
use App\Models\Wallet;
use App\Models\WalletTransaction;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;

class WalletService
{
    public function getOrCreateWallet(User $user): Wallet
    {
        return Wallet::query()->firstOrCreate(
            ['user_id' => $user->id],
            ['balance_egp' => 0],
        );
    }

    public function credit(User $user, int $amountEgp, ?string $reference = null): WalletTransaction
    {
        $this->assertPositiveAmount($amountEgp);

        return DB::transaction(function () use ($user, $amountEgp, $reference): WalletTransaction {
            $wallet = $this->lockWalletForUser($user);

            $balanceBefore = $wallet->balance_egp;
            $balanceAfter = $balanceBefore + $amountEgp;

            $wallet->balance_egp = $balanceAfter;
            $wallet->save();

            return $wallet->transactions()->create([
                'type' => WalletTransaction::TYPE_CREDIT,
                'amount_egp' => $amountEgp,
                'balance_before' => $balanceBefore,
                'balance_after' => $balanceAfter,
                'reference' => $reference,
            ]);
        });
    }

    public function debit(User $user, int $amountEgp, ?string $reference = null): WalletTransaction
    {
        $this->assertPositiveAmount($amountEgp);

        return DB::transaction(function () use ($user, $amountEgp, $reference): WalletTransaction {
            $wallet = $this->lockWalletForUser($user);

            $balanceBefore = $wallet->balance_egp;

            if ($balanceBefore < $amountEgp) {
                throw InsufficientWalletBalanceException::forDebit($amountEgp, $balanceBefore);
            }

            $balanceAfter = $balanceBefore - $amountEgp;

            $wallet->balance_egp = $balanceAfter;
            $wallet->save();

            return $wallet->transactions()->create([
                'type' => WalletTransaction::TYPE_DEBIT,
                'amount_egp' => $amountEgp,
                'balance_before' => $balanceBefore,
                'balance_after' => $balanceAfter,
                'reference' => $reference,
            ]);
        });
    }

    private function lockWalletForUser(User $user): Wallet
    {
        $wallet = Wallet::query()
            ->where('user_id', $user->id)
            ->lockForUpdate()
            ->first();

        if ($wallet === null) {
            Wallet::query()->create([
                'user_id' => $user->id,
                'balance_egp' => 0,
            ]);

            $wallet = Wallet::query()
                ->where('user_id', $user->id)
                ->lockForUpdate()
                ->firstOrFail();
        }

        return $wallet;
    }

    private function assertPositiveAmount(int $amountEgp): void
    {
        if ($amountEgp <= 0) {
            throw new InvalidArgumentException('Wallet amount must be a positive integer of EGP.');
        }
    }
}
