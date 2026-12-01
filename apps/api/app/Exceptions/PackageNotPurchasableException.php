<?php

namespace App\Exceptions;

use RuntimeException;

class PackageNotPurchasableException extends RuntimeException
{
    public static function inactiveOrMissing(): self
    {
        return new self('Package is not available for purchase.');
    }
}
