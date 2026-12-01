<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\Wasender\FakeWasenderClient;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class MePhoneOtpTest extends TestCase
{
    private const SAMPLE_PHONE_LOCAL = '01012345678';

    private const SAMPLE_PHONE_E164 = '+201012345678';

    public function test_request_and_verify_otp_binds_phone_in_e164(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        $this->withToken($token)->postJson('/api/me/phone/request-otp', [
            'phone' => self::SAMPLE_PHONE_LOCAL,
        ])->assertOk()->assertJsonPath('status', 'sent');

        /** @var FakeWasenderClient $wasender */
        $wasender = $this->app->make(FakeWasenderClient::class);
        $message = $wasender->lastMessage();

        $this->assertNotNull($message);
        $this->assertSame(self::SAMPLE_PHONE_E164, $message['to']);
        $this->assertMatchesRegularExpression('/\d{6}/', $message['text']);

        preg_match('/(\d{6})/', $message['text'], $matches);
        $code = $matches[1];

        $verify = $this->withToken($token)->postJson('/api/me/phone/verify-otp', [
            'phone' => self::SAMPLE_PHONE_LOCAL,
            'code' => $code,
        ]);

        $verify->assertOk()
            ->assertJsonPath('status', 'verified')
            ->assertJsonPath('user.phone', self::SAMPLE_PHONE_E164)
            ->assertJsonPath('user.phone_local', self::SAMPLE_PHONE_LOCAL);

        $this->assertDatabaseHas('users', [
            'id' => $user->id,
            'phone' => self::SAMPLE_PHONE_E164,
        ]);

        $user->refresh();
        $this->assertNotNull($user->phone_verified_at);
        $this->assertNull($user->phone_otp_code_hash);
    }

    public function test_wasender_client_is_fakeable_in_tests(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        /** @var FakeWasenderClient $wasender */
        $wasender = $this->app->make(FakeWasenderClient::class);
        $wasender->reset();

        $this->withToken($token)->postJson('/api/me/phone/request-otp', [
            'phone' => self::SAMPLE_PHONE_LOCAL,
        ])->assertOk();

        $this->assertCount(1, $wasender->sentMessages());
    }

    public function test_request_otp_rejects_invalid_phone(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        $this->withToken($token)->postJson('/api/me/phone/request-otp', [
            'phone' => '12345',
        ])->assertUnprocessable()->assertJsonValidationErrors(['phone']);
    }

    public function test_verify_otp_rejects_wrong_code(): void
    {
        $user = User::factory()->create([
            'phone_otp_phone' => self::SAMPLE_PHONE_E164,
            'phone_otp_code_hash' => Hash::make('123456'),
            'phone_otp_expires_at' => now()->addMinutes(10),
        ]);
        $token = $user->createToken('api')->plainTextToken;

        $this->withToken($token)->postJson('/api/me/phone/verify-otp', [
            'phone' => self::SAMPLE_PHONE_LOCAL,
            'code' => '000000',
        ])->assertUnprocessable()->assertJsonValidationErrors(['code']);
    }

    public function test_phone_already_used_by_another_account_is_rejected(): void
    {
        User::factory()->create(['phone' => self::SAMPLE_PHONE_E164]);
        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        $this->withToken($token)->postJson('/api/me/phone/request-otp', [
            'phone' => self::SAMPLE_PHONE_LOCAL,
        ])->assertUnprocessable()->assertJsonValidationErrors(['phone']);
    }

    public function test_phone_endpoints_require_authentication(): void
    {
        $this->postJson('/api/me/phone/request-otp', ['phone' => self::SAMPLE_PHONE_LOCAL])
            ->assertUnauthorized();

        $this->postJson('/api/me/phone/verify-otp', [
            'phone' => self::SAMPLE_PHONE_LOCAL,
            'code' => '123456',
        ])->assertUnauthorized();
    }
}
