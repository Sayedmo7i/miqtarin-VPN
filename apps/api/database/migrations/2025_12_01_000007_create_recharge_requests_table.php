<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('recharge_requests', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->unsignedBigInteger('amount_egp');
            $table->string('transfer_name', 32);
            $table->string('gateway_code');
            $table->string('status', 24)->default('pending');
            $table->string('payment_intent_id')->nullable()->unique();
            $table->text('notes')->nullable();
            $table->timestamp('processed_at')->nullable();
            $table->timestamps();

            $table->index(['status', 'gateway_code', 'created_at']);
            $table->index(['transfer_name', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('recharge_requests');
    }
};
