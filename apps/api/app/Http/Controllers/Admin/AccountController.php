<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Resources\AdminAccountResource;
use App\Models\Entitlement;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class AccountController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $query = User::query()
            ->with(['wallet', 'entitlements' => fn ($q) => $q->with('package')->latest()->limit(5)])
            ->withCount([
                'entitlements as active_entitlements_count' => fn ($q) => $q->where('status', Entitlement::STATUS_ACTIVE),
                'entitlements as queued_entitlements_count' => fn ($q) => $q->where('status', Entitlement::STATUS_QUEUED),
            ])
            ->latest();

        $search = trim((string) $request->query('q', ''));
        if ($search !== '') {
            $escaped = str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $search);
            $pattern = '%'.$escaped.'%';

            $query->where(function ($builder) use ($pattern): void {
                $builder
                    ->whereRaw("username LIKE ? ESCAPE '!'", [$pattern])
                    ->orWhereRaw("email LIKE ? ESCAPE '!'", [$pattern])
                    ->orWhereRaw("phone LIKE ? ESCAPE '!'", [$pattern])
                    ->orWhereRaw("marzban_username LIKE ? ESCAPE '!'", [$pattern]);
            });
        }

        $perPage = min(max((int) $request->query('per_page', 40), 1), 100);
        $accounts = $query->paginate($perPage)->withQueryString();

        return AdminAccountResource::collection($accounts);
    }
}
