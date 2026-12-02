<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\View\View;

class AccountWebController extends Controller
{
    public function index(Request $request): View
    {
        $query = User::query()
            ->with(['wallet', 'entitlements' => fn ($q) => $q->latest()->limit(5)])
            ->withCount([
                'entitlements as active_entitlements_count' => fn ($q) => $q->where('status', 'active'),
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

        $accounts = $query->paginate(40)->withQueryString();

        return view('admin.accounts', [
            'accounts' => $accounts,
            'search' => $search,
        ]);
    }
}
