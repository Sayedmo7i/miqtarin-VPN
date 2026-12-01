<?php

namespace App\Services\Phone;

class EgyptianPhoneNormalizer
{
    /**
     * Normalize Egyptian mobile input to E.164 (+20…).
     */
    public function toE164(string $input): ?string
    {
        $local = $this->toLocalEg($input);

        if ($local === null) {
            return null;
        }

        return '+20'.substr($local, 1);
    }

    /**
     * Local Vodafone-style MSISDN (11 digits, leading 0).
     */
    public function toLocalEg(string $input): ?string
    {
        $digits = preg_replace('/\D+/', '', $input) ?? '';

        if ($digits === '') {
            return null;
        }

        if (str_starts_with($digits, '20') && strlen($digits) >= 12) {
            $digits = '0'.substr($digits, 2);
        }

        if (! str_starts_with($digits, '0') && strlen($digits) === 10 && str_starts_with($digits, '1')) {
            $digits = '0'.$digits;
        }

        if (! preg_match('/^01[0125]\d{8}$/', $digits)) {
            return null;
        }

        return $digits;
    }

    public function localFromE164(string $e164): ?string
    {
        $digits = preg_replace('/\D+/', '', $e164) ?? '';

        if (! str_starts_with($digits, '20')) {
            return null;
        }

        return $this->toLocalEg('0'.substr($digits, 2));
    }
}
