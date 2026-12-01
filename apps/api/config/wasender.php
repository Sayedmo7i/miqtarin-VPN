<?php

return [
    'api_url' => env('WASENDER_API_URL', 'https://www.wasenderapi.com/api/send-message'),
    'api_key' => env('WASENDER_API_KEY'),
    'otp_ttl_minutes' => (int) env('WASENDER_OTP_TTL_MINUTES', 10),
    'otp_length' => 6,
];
