<?php

namespace App\Http\Controllers;

use App\Http\Requests\RequestPhoneOtpRequest;
use App\Http\Requests\VerifyPhoneOtpRequest;
use App\Http\Resources\AccountResource;
use App\Services\Phone\PhoneOtpService;
use Illuminate\Http\JsonResponse;

class MePhoneController extends Controller
{
    public function __construct(
        private readonly PhoneOtpService $phoneOtp,
    ) {}

    public function requestOtp(RequestPhoneOtpRequest $request): JsonResponse
    {
        $this->phoneOtp->requestOtp($request->user(), $request->validated('phone'));

        return response()->json([
            'status' => 'sent',
            'message' => 'Verification code sent via WhatsApp.',
        ]);
    }

    public function verifyOtp(VerifyPhoneOtpRequest $request): JsonResponse
    {
        $user = $this->phoneOtp->verifyOtp(
            $request->user(),
            $request->validated('phone'),
            $request->validated('code'),
        );

        return response()->json([
            'status' => 'verified',
            'user' => new AccountResource($user),
        ]);
    }
}
