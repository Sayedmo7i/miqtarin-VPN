<?php

namespace App\Http\Resources;

use App\Models\User;
use App\Services\Phone\EgyptianPhoneNormalizer;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin User
 */
class AccountResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        /** @var User $user */
        $user = $this->resource;

        $phones = app(EgyptianPhoneNormalizer::class);
        $phoneLocal = $user->phone !== null
            ? $phones->localFromE164($user->phone)
            : null;

        return [
            'id' => $user->id,
            'username' => $user->username,
            'email' => $user->email,
            'phone' => $user->phone,
            'phone_local' => $phoneLocal,
            'phone_verified_at' => $user->phone_verified_at,
            'created_at' => $user->created_at,
        ];
    }
}
