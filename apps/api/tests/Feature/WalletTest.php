<?php

namespace Tests\Feature;

use App\Exceptions\InsufficientWalletBalanceException;
use App\Models\User;
use App\Models\WalletTransaction;
use App\Services\WalletService;
use Illuminate\Support\Facades\DB;
use InvalidArgumentException;
use Tests\TestCase;

class WalletTest extends TestCase
{
    public function test_new_account_starts_with_zero_egp_wallet(): void
    {
        $response = $this->postJson('/api/register', [
            'username' => 'walletuser',
            'password' => 'secret-pass',
            'password_confirmation' => 'secret-pass',
        ]);

        $response->assertCreated();

        $user = User::query()->where('username', 'walletuser')->first();
        $this->assertNotNull($user);
        $this->assertDatabaseHas('wallets', [
            'user_id' => $user->id,
            'balance_egp' => 0,
        ]);
    }

    public function test_wallet_endpoint_requires_authentication(): void
    {
        $this->getJson('/api/wallet')->assertUnauthorized();
    }

    public function test_wallet_endpoint_returns_current_balance_for_customer(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        app(WalletService::class)->credit($user, 250, 'test-deposit');

        $response = $this->withToken($token)->getJson('/api/wallet');

        $response->assertOk()
            ->assertJsonPath('wallet.balance_egp', 250)
            ->assertJsonPath('wallet.currency', 'EGP');
    }

    public function test_credit_writes_ledger_with_balance_before_and_after(): void
    {
        $user = User::factory()->create();
        $service = app(WalletService::class);

        $transaction = $service->credit($user, 100, 'deposit-1');

        $this->assertSame(WalletTransaction::TYPE_CREDIT, $transaction->type);
        $this->assertSame(100, $transaction->amount_egp);
        $this->assertSame(0, $transaction->balance_before);
        $this->assertSame(100, $transaction->balance_after);
        $this->assertSame(100, $user->wallet->fresh()->balance_egp);
    }

    public function test_debit_writes_ledger_and_reduces_balance(): void
    {
        $user = User::factory()->create();
        $service = app(WalletService::class);

        $service->credit($user, 200, 'deposit');
        $debit = $service->debit($user, 75, 'purchase-hold');

        $this->assertSame(WalletTransaction::TYPE_DEBIT, $debit->type);
        $this->assertSame(75, $debit->amount_egp);
        $this->assertSame(200, $debit->balance_before);
        $this->assertSame(125, $debit->balance_after);
        $this->assertSame(125, $user->wallet->fresh()->balance_egp);
    }

    public function test_debit_rejects_insufficient_balance_without_mutating_wallet(): void
    {
        $user = User::factory()->create();
        $service = app(WalletService::class);
        $service->credit($user, 50, 'deposit');

        try {
            $service->debit($user, 51, 'too-much');
            $this->fail('Expected InsufficientWalletBalanceException.');
        } catch (InsufficientWalletBalanceException) {
            // expected
        }

        $this->assertSame(50, $user->wallet->fresh()->balance_egp);
        $this->assertDatabaseCount('wallet_transactions', 1);
    }

    public function test_credit_rejects_non_positive_amounts(): void
    {
        $user = User::factory()->create();
        $service = app(WalletService::class);

        $this->expectException(InvalidArgumentException::class);
        $service->credit($user, 0);
    }

    public function test_sequential_credits_chain_balance_snapshots(): void
    {
        $user = User::factory()->create();
        $service = app(WalletService::class);

        $first = $service->credit($user, 10, 'a');
        $second = $service->credit($user, 20, 'b');
        $third = $service->credit($user, 30, 'c');

        $this->assertSame(0, $first->balance_before);
        $this->assertSame(10, $first->balance_after);
        $this->assertSame(10, $second->balance_before);
        $this->assertSame(30, $second->balance_after);
        $this->assertSame(30, $third->balance_before);
        $this->assertSame(60, $third->balance_after);
        $this->assertSame(60, $user->wallet->fresh()->balance_egp);
    }

    public function test_credit_is_transactional_under_row_lock(): void
    {
        $user = User::factory()->create();
        $service = app(WalletService::class);

        DB::transaction(function () use ($service, $user): void {
            for ($i = 0; $i < 25; $i++) {
                $service->credit($user->fresh(), 2, "batch-{$i}");
            }
        });

        $this->assertSame(50, $user->wallet->fresh()->balance_egp);
        $this->assertDatabaseCount('wallet_transactions', 25);

        $transactions = WalletTransaction::query()
            ->where('wallet_id', $user->wallet->id)
            ->orderBy('id')
            ->get();

        $expectedBalance = 0;
        foreach ($transactions as $transaction) {
            $this->assertSame($expectedBalance, $transaction->balance_before);
            $expectedBalance = $transaction->balance_after;
            $this->assertSame(WalletTransaction::TYPE_CREDIT, $transaction->type);
        }

        $this->assertSame(50, $expectedBalance);
    }
}
