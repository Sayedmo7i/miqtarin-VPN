# One Marzban user per Account; queue lives in Laravel

Each Customer Account maps to a single Marzban user on the VPN Host. Laravel owns Active vs Queued Entitlements. When the Active Entitlement changes (expiry, traffic exhaust, or queue advance), Laravel updates that same Marzban user’s quota, expiry, concurrent limit, and Connection Profile/inbound to match the new Active Package. We do not create one Marzban user per Queued Entitlement.
