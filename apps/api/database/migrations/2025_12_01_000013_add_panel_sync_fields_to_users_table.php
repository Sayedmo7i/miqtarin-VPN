<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->timestamp('last_panel_synced_at')->nullable()->after('marzban_vless_uuid');
            $table->text('last_panel_sync_error')->nullable()->after('last_panel_synced_at');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropColumn(['last_panel_synced_at', 'last_panel_sync_error']);
        });
    }
};
