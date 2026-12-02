<?php

$vlessInbounds = array_values(array_filter(array_map(
    static fn (string $tag): string => trim($tag),
    explode(',', (string) env('MARZBAN_VLESS_INBOUNDS', 'VLESS TCP REALITY')),
)));

return [
    /*
    |--------------------------------------------------------------------------
    | Marzban VPN panel (App Host → VPN Host)
    |--------------------------------------------------------------------------
    |
    | Live VPN Host example: https://marzban.muqtaren.com
    | Never commit MARZBAN_ADMIN_PASS or other secrets — set them on the App Host only.
    | See docs/ops/app-host-deploy.md and docs/ops/panel-gateway.md.
    |
    */
    'base_url' => rtrim((string) env('MARZBAN_BASE_URL', ''), '/'),
    'admin_user' => env('MARZBAN_ADMIN_USER'),
    'admin_password' => env('MARZBAN_ADMIN_PASS'),
    'verify_ssl' => filter_var(env('MARZBAN_VERIFY_SSL', true), FILTER_VALIDATE_BOOL),

    /*
    | Inbound tags that must already exist on Marzban (Core Settings).
    | Default matches the MUQTAREN VLESS Reality inbound (SNI ea.com on the panel).
    */
    'default_inbounds' => [
        'vless' => $vlessInbounds !== [] ? $vlessInbounds : ['VLESS TCP REALITY'],
    ],
];
