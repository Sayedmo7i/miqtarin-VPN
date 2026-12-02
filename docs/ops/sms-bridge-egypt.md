# SMS Bridge — Egypt / EGP forwarder (live)

> **ADR:** [0004 — SMS Bridge wallet recharge](../adr/0004-sms-bridge-wallet-recharge.md)  
> **Spec:** [sms-payment-bridge.md](../specs/sms-payment-bridge.md)  
> **Rotate webhook secret:** [secrets-rotation.md](./secrets-rotation.md) § SMS Bridge

Vodafone Cash and InstaPay do not expose a top-up API for this pattern. The live path is: customer transfers EGP → bank/wallet SMS on a dedicated Android phone → SMS Forwarder → App Host webhook → parse/match → wallet credit.

## Endpoints

| Method | Path | Auth |
|--------|------|------|
| `POST` | `/webhooks/sms-payment` | Query `secret=` **or** header `X-Webhook-Secret` |
| `POST` | `/api/webhooks/sms-payment` | Same (alias) |

Required query: `gateway=vodafone_cash` or `gateway=instapay`.

The secret must match an **active** `payment_gateways.webhook_secret` for that `code`. Secrets live in the database, not in `.env`.

## Egypt / EGP forwarder setup

1. Keep a dedicated Android phone on charger with the receiving Vodafone Cash SIM and/or bank SMS for the InstaPay destination account.
2. Install an SMS forwarder (example: [SMS Forwarder on Play Store](https://play.google.com/store/apps/details?id=com.idrod.smsforwarder)).
3. Disable battery optimization / enable autostart for that app.
4. In Admin, create or open a Payment Gateway:
   - Vodafone Cash: `code=vodafone_cash`, receiving wallet phone, strong `webhook_secret`
   - InstaPay: `code=instapay`, `bank_type` (e.g. `banque_misr`), account identifiers, strong `webhook_secret`
5. Point the forwarder at HTTPS App Host (example live host):

```
https://vpn.api.muqtaren.com/webhooks/sms-payment?gateway=vodafone_cash&secret=YOUR_SECRET
https://vpn.api.muqtaren.com/webhooks/sms-payment?gateway=instapay&secret=YOUR_SECRET
```

6. Forwarder body template (JSON):

```json
{
  "from": "{{from}}",
  "content": "{{body}}",
  "sent_time": "{{time}}"
}
```

7. Sender filters (rules):

| Gateway | Suggested sender filter |
|---------|-------------------------|
| Vodafone Cash | `Vodafone` / `VodafoneCash` / `VF-Cash` |
| InstaPay | Receiving bank SMS sender (`BanqueMisr`, `NBE`, `CIB`, …) — not the InstaPay app |

## Captured / fixture SMS samples (EGP)

These samples match the parsers in `SmsPaymentParser` and the fixtures in `SmsPaymentBridgeTest`. Use them to verify the webhook without waiting for a real transfer. Amounts and refs are synthetic.

**Vodafone Cash (English):**

```
Received EGP 150.00 from 01012345678. Your balance is updated. Ref: 987654321
```

**Vodafone Cash (Arabic):**

```
تم استلام مبلغ 150 جنيه من 01012345678 رقم العملية: 987654322
```

**InstaPay / Banque Misr:**

```
تم اضافة مبلغ 200 EGP الى حساب رقم xxx5678
```

Repo copies (for scripts): `scripts/app-host/fixtures/sms-vodafone-en.txt`, `sms-vodafone-ar.txt`, `sms-banque-misr.txt`.

## Verify webhook with a sample (ops)

Prerequisites: active gateway row + known `webhook_secret` on the target App Host. Do not paste secrets into git, issues, or chat logs.

```bash
export APP_BASE_URL=https://vpn.api.muqtaren.com
export SMS_WEBHOOK_SECRET='…'   # from Admin / DB — never commit
export SMS_GATEWAY=vodafone_cash

# Expect awaiting_match (no pending recharge) or approved (if a matching pending exists)
curl -sS -X POST \
  "$APP_BASE_URL/webhooks/sms-payment?gateway=${SMS_GATEWAY}&secret=${SMS_WEBHOOK_SECRET}" \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d "{\"from\":\"VodafoneCash\",\"content\":\"$(cat scripts/app-host/fixtures/sms-vodafone-en.txt)\"}"
```

Or:

```bash
export APP_BASE_URL=https://vpn.api.muqtaren.com
export SMS_WEBHOOK_SECRET='…'
./scripts/app-host/smoke-sms-webhook.sh
```

### Expected responses

| JSON `status` | Meaning |
|---------------|---------|
| `approved` | Matched a pending recharge; wallet credited |
| `awaiting_match` | Parsed OK; no pending match yet (success for parse smoke) |
| `idempotent` | Reference already used on an approved recharge |
| HTTP `401` / `403` | Missing or wrong secret |
| HTTP `422` + sms_log `failed` | Parse failed — SMS wording changed; update regex |

Confirm in Admin: `/admin/sms-logs` and `GET /api/admin/ops/sms-bridge` (last webhook, failure counts).

## Happy path after sample smoke

1. Customer creates pending recharge for the same amount / sender rules.
2. Real transfer SMS arrives (or post another fixture with a **new** `Ref:` / عملية number).
3. Wallet balance increases; recharge `approved`; sms_log `success`.

## Related

- Daily ops: [daily-checklist.md](./daily-checklist.md) §1
- Wasender OTP (separate): [wasender-otp.md](./wasender-otp.md)
