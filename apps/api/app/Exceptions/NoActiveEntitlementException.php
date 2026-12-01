<?php

namespace App\Exceptions;

use RuntimeException;

class NoActiveEntitlementException extends RuntimeException
{
    public static function create(): self
    {
        return new self('No active entitlement.');
    }
}
