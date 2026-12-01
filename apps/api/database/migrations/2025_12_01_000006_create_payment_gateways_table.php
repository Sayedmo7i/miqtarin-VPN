<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payment_gateways', function (Blueprint $table) {
            $table->id();
            $table->string('name');
            $table->string('code', 32);
            $table->boolean('is_active')->default(true);
            $table->string('webhook_secret');
            $table->string('phone')->nullable();
            $table->string('account_identifier')->nullable();
            $table->string('bank_type')->nullable();
            $table->string('instapay_username')->nullable();
            $table->string('account_holder')->nullable();
            $table->text('notes')->nullable();
            $table->timestamps();

            $table->index(['code', 'is_active']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payment_gateways');
    }
};
