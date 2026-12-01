<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sms_logs', function (Blueprint $table) {
            $table->id();
            $table->string('channel', 32)->default('sms_webhook');
            $table->string('sender')->nullable();
            $table->text('content');
            $table->string('status', 24);
            $table->json('metadata')->nullable();
            $table->text('error_message')->nullable();
            $table->foreignId('recharge_request_id')->nullable()->constrained()->nullOnDelete();
            $table->timestamps();

            $table->index(['status', 'created_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sms_logs');
    }
};
