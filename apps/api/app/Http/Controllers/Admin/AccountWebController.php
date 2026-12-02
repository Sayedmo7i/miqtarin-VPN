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
            $query->where(function ($builder) use ($search): void {
                $builder
                    ->where('username', 'like', '%'.$search.'%')
                    ->orWhere('email', 'like', '%'.$search.'%')
                    ->orWhere('phone', 'like', '%'.$search.'%')
                    ->orWhere('marzban_username', 'like', '%'.$search.'%');
            });
        }

        $accounts = $query->paginate(40)->withQueryString();

        return view('admin.accounts', [
            'accounts' => $accounts,
            'search' => $search,
        ]);
    }
}
