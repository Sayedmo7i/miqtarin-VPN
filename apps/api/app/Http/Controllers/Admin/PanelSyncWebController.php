<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\View\View;

class PanelSyncWebController extends Controller
{
    public function __invoke(): View
    {
        $users = User::query()
            ->whereNotNull('last_panel_sync_error')
            ->orderByDesc('updated_at')
            ->limit(100)
            ->get([
                'id',
                'username',
                'marzban_username',
                'last_panel_synced_at',
                'last_panel_sync_error',
                'updated_at',
            ]);

        return view('admin.panel-sync', [
            'users' => $users,
        ]);
    }
}
