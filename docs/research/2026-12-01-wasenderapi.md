# WasenderAPI (quick notes)

Date: 2026-12-01  
Site: https://wasenderapi.com/

## Role in MUQTAREN VPN

OTP (phone verify / recovery), recharge/purchase alerts, and Admin→Customer notifications.

## Facts from primary pages

- Send text: `POST https://www.wasenderapi.com/api/send-message` with `Authorization: Bearer <API_KEY>`, body `{ "to": "<E.164>", "text": "..." }` ([send text docs](https://www.wasenderapi.com/api-docs/messages/send-text-message)).
- Session model: link WhatsApp via QR in dashboard; API key from connected session ([getting started](https://www.wasenderapi.com/api-docs/getting-started/getting-started-with-wasenderapi)).
- Official Laravel SDK listed on homepage — fits App Host stack.
- Pricing page shows session-based plans (e.g. Basic from $6/mo) with no per-message fee claimed on marketing page — verify current plan at signup.
- OTP is application-generated; Wasender only delivers the message ([OTP PHP guide](https://www.wasenderapi.com/blog/how-to-send-otp-for-password-recovery-using-php-and-whatsapp-api)).

## Not for

- Payment SMS matching (that remains SMS Bridge on the receiving Android phone).
