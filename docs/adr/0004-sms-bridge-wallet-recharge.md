# SMS Bridge for Vodafone Cash / InstaPay wallet recharge

There is no official API for this top-up pattern. We adopt SMS Bridge: Customer transfers manually → SMS on a dedicated Android phone → SMS Forwarder webhook → parse/match → credit Wallet, with Admin manual approve as fallback. Canonical language-agnostic spec: `docs/specs/sms-payment-bridge.md`. Idempotency uses SMS reference IDs; unmatched SMS stay awaiting_match for retroactive match when a Recharge Request is created.
