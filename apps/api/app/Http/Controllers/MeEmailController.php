<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateMeEmailRequest;
use App\Http\Resources\AccountResource;
use Illuminate\Http\JsonResponse;

class MeEmailController extends Controller
{
    public function update(UpdateMeEmailRequest $request): JsonResponse
    {
        $user = $request->user();
        $user->forceFill([
            'email' => $request->validated('email'),
        ])->save();

        return response()->json([
            'user' => new AccountResource($user->refresh()),
        ]);
    }
}
