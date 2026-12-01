<?php

return [
    'base_url' => rtrim((string) env('MARZBAN_BASE_URL', ''), '/'),
    'admin_user' => env('MARZBAN_ADMIN_USER'),
    'admin_password' => env('MARZBAN_ADMIN_PASS'),
    'verify_ssl' => filter_var(env('MARZBAN_VERIFY_SSL', true), FILTER_VALIDATE_BOOL),
    'default_inbounds' => [],
];
