<?php

namespace App\Services\Phone;

use App\Models\User;
use App\Services\Wasender\WasenderClient;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class PhoneOtpService
{
    public function __construct(
        private readonly WasenderClient $wasender,
        private readonly EgyptianPhoneNormalizer $phones,
    ) {}

    public function requestOtp(User $user, string $rawPhone): void
    {
        $e164 = $this->phones->toE164($rawPhone);

        if ($e164 === null) {
            throw ValidationException::withMessages([
                'phone' => ['Enter a valid Egyptian mobile number.'],
            ]);
        }

        $taken = User::query()
            ->where('phone', $e164)
            ->whereKeyNot($user->getKey())
            ->exists();

        if ($taken) {
            throw ValidationException::withMessages([
                'phone' => ['This phone number is already linked to another account.'],
            ]);
        }

        $code = $this->generateCode();
        $ttl = (int) config('wasender.otp_ttl_minutes', 10);

        $user->forceFill([
            'phone_otp_phone' => $e164,
            'phone_otp_code_hash' => Hash::make($code),
            'phone_otp_expires_at' => now()->addMinutes($ttl),
        ])->save();

        $this->wasender->sendText(
            $e164,
            sprintf('Your MUQTAREN VPN verification code is %s. It expires in %d minutes.', $code, $ttl),
        );
    }

    public function verifyOtp(User $user, string $rawPhone, string $code): User
    {
        $e164 = $this->phones->toE164($rawPhone);

        if ($e164 === null) {
            throw ValidationException::withMessages([
                'phone' => ['Enter a valid Egyptian mobile number.'],
            ]);
        }

        if ($user->phone_otp_phone !== $e164) {
            throw ValidationException::withMessages([
                'code' => ['No pending verification for this phone number. Request a new code.'],
            ]);
        }

        if ($user->phone_otp_expires_at === null || $user->phone_otp_expires_at->isPast()) {
            throw ValidationException::withMessages([
                'code' => ['This verification code has expired. Request a new one.'],
            ]);
        }

        if ($user->phone_otp_code_hash === null || ! Hash::check($code, $user->phone_otp_code_hash)) {
            throw ValidationException::withMessages([
                'code' => ['The verification code is incorrect.'],
            ]);
        }

        $taken = User::query()
            ->where('phone', $e164)
            ->whereKeyNot($user->getKey())
            ->exists();

        if ($taken) {
            throw ValidationException::withMessages([
                'phone' => ['This phone number is already linked to another account.'],
            ]);
        }

        $user->forceFill([
            'phone' => $e164,
            'phone_verified_at' => now(),
            'phone_otp_phone' => null,
            'phone_otp_code_hash' => null,
            'phone_otp_expires_at' => null,
        ])->save();

        return $user->refresh();
    }

    private function generateCode(): string
    {
        $length = (int) config('wasender.otp_length', 6);

        $max = (10 ** $length) - 1;
        $min = 10 ** ($length - 1);

        return (string) random_int($min, $max);
    }
}
