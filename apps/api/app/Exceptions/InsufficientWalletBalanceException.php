<?php

namespace App\Exceptions;

use RuntimeException;

class InsufficientWalletBalanceException extends RuntimeException
{
    public static function forDebit(int $requestedEgp, int $availableEgp): self
    {
        return new self(
            "Insufficient wallet balance: requested {$requestedEgp} EGP, available {$availableEgp} EGP."
        );
    }
}
