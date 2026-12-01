# Wallet top-up then Store Purchase

Commerce is two steps: (1) Recharge Request + SMS Bridge (or Admin) credits the Wallet; (2) Customer buys a Package in the Store by spending Wallet balance, which creates/activates an Entitlement for connect/export. Package Purchase never hits the SMS matcher directly. This matches the SMS Bridge spec and keeps top-up idempotency separate from catalog pricing.
