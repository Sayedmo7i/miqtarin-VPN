<?php

namespace App\Services\SmsBridge;

use App\Models\PaymentGateway;

class SmsPaymentParser
{
    public function parse(string $content, PaymentGateway $gateway): ?ParsedSmsPayment
    {
        return match ($gateway->code) {
            PaymentGateway::CODE_VODAFONE_CASH => $this->parseVodafoneCash($content),
            PaymentGateway::CODE_INSTAPAY => $this->parseInstaPay($content, $gateway->bank_type),
            default => null,
        };
    }

    public function parseVodafoneCash(string $content): ?ParsedSmsPayment
    {
        $patterns = [
            '/Received EGP\s*([\d.]+)\s*from\s*(?:002)?(01\d{9})[\s\S]*?Ref:\s*(\d+)/i',
            '/تم استلام مبلغ\s*([\d.]+)\s*جنيه\s*من\s*(?:رقم\s*)?(01\d{9})[\s\S]*?رقم العملية:\s*(\d+)/u',
        ];

        foreach ($patterns as $pattern) {
            if (preg_match($pattern, $content, $matches) === 1) {
                return new ParsedSmsPayment(
                    amountEgp: $this->normalizeAmount($matches[1]),
                    senderDetail: $matches[2],
                    referenceId: $matches[3],
                );
            }
        }

        return null;
    }

    public function parseInstaPay(string $content, ?string $bankType): ?ParsedSmsPayment
    {
        if ($bankType === 'banque_misr') {
            $banquePattern = '/تم\s*اضافة\s*مبلغ\s*([\d.]+)\s*(?:EGP|جم)?\s*الى\s*حساب\s*رقم\s*(?:xxx)?(\d+)/iu';
            if (preg_match($banquePattern, $content, $matches) === 1) {
                $referenceId = 'BM-'.$matches[2];

                return new ParsedSmsPayment(
                    amountEgp: $this->normalizeAmount($matches[1]),
                    senderDetail: null,
                    referenceId: $referenceId,
                );
            }
        }

        $genericPattern = '/(?:إضافة مبلغ|استلام|Received EGP|إضافة رصيد)\s*([\d.]+)/iu';
        if (preg_match($genericPattern, $content, $matches) === 1) {
            return new ParsedSmsPayment(
                amountEgp: $this->normalizeAmount($matches[1]),
                senderDetail: null,
                referenceId: 'IP-'.now()->timestamp,
            );
        }

        return null;
    }

    private function normalizeAmount(string $raw): int
    {
        return (int) round((float) $raw);
    }
}
