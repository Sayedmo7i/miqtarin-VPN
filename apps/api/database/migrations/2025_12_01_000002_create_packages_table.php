<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('packages', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->text('description')->nullable();
            $table->unsignedInteger('traffic_quota_gb');
            $table->unsignedInteger('duration_days');
            $table->unsignedSmallInteger('concurrent_connection_limit');
            $table->unsignedInteger('price_egp');
            $table->boolean('is_active')->default(true);
            $table->string('profile_type', 32);
            $table->string('profile_host');
            $table->unsignedSmallInteger('profile_port');
            $table->string('profile_security', 32);
            $table->string('profile_sni')->nullable();
            $table->string('profile_alpn')->nullable();
            $table->string('profile_fingerprint')->nullable();
            $table->boolean('profile_allow_insecure')->default(false);
            $table->string('profile_network', 32)->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('packages');
    }
};
