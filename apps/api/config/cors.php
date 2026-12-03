<?php

$allowedOrigins = array_values(array_filter(array_map(
    static fn (?string $origin): string => is_string($origin) ? rtrim(trim($origin), '/') : '',
    [
        env('FRONTEND_URL', 'https://vpn.muqtaren.com'),
        env('ADMIN_FRONTEND_URL', 'https://admin.vpn.muqtaren.com'),
    ],
), static fn (string $origin): bool => $origin !== '' && ! str_contains($origin, '*')));

return [

    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS) Configuration
    |--------------------------------------------------------------------------
    */

    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    'allowed_methods' => ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],

    'allowed_origins' => $allowedOrigins,

    'allowed_origins_patterns' => [],

    'allowed_headers' => ['Accept', 'Authorization', 'Content-Type', 'Origin', 'X-CSRF-TOKEN', 'X-Requested-With'],

    'exposed_headers' => [],

    'max_age' => 3600,

    'supports_credentials' => true,

];
