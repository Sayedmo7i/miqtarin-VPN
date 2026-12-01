# Concurrent connection limit, not device registry

Package device limits mean simultaneous VPN sessions (e.g. 5 at once), not a registry of bound devices. This matches Panel capabilities for MVP, avoids device-unbind support burden, and keeps Entitlement rules simple: traffic + expiry + concurrent sessions.
