<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('phone', 20)->nullable()->unique()->after('email');
            $table->timestamp('phone_verified_at')->nullable()->after('phone');
            $table->string('phone_otp_phone', 20)->nullable()->after('phone_verified_at');
            $table->string('phone_otp_code_hash')->nullable()->after('phone_otp_phone');
            $table->timestamp('phone_otp_expires_at')->nullable()->after('phone_otp_code_hash');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'phone',
                'phone_verified_at',
                'phone_otp_phone',
                'phone_otp_code_hash',
                'phone_otp_expires_at',
            ]);
        });
    }
};
