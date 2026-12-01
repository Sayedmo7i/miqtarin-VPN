<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('entitlements', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('package_id')->constrained()->restrictOnDelete();
            $table->string('status', 16);
            $table->timestamp('starts_at')->nullable();
            $table->timestamp('ends_at')->nullable();
            $table->unsignedInteger('duration_days');
            $table->unsignedInteger('traffic_quota_gb');
            $table->unsignedInteger('traffic_used_gb')->default(0);
            $table->boolean('traffic_exhausted')->default(false);
            $table->unsignedSmallInteger('queue_position')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'status']);
            $table->index(['user_id', 'queue_position']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('entitlements');
    }
};
