# Wasender — live WhatsApp OTP on App Host

> **ADR:** [0009 — Auth and Wasender](../adr/0009-auth-and-wasender.md)  
> **Research:** [2026-12-01-wasenderapi.md](../research/2026-12-01-wasenderapi.md)  
> **Deploy:** [app-host-deploy.md](./app-host-deploy.md)  
> **Rotate key:** [secrets-rotation.md](./secrets-rotation.md) § Wasender

OTP, recovery codes, and product alerts go through WasenderAPI. The SMS Bridge is payment matching only. Do not use carrier SMS OTP.

## Binding (non-mock)

| `APP_ENV` | `WasenderClient` implementation |
|-----------|----------------------------------|
| `testing` | `FakeWasenderClient` (records messages; PHPUnit only) |
| anything else (`local`, `staging`, `production`) | `HttpWasenderClient` → live `POST` Wasender |

Set `WASENDER_API_KEY` on the App Host for every non-test environment that must send OTP. An empty key makes `HttpWasenderClient` throw `WASENDER_API_KEY is not configured.`

## Env (App Host `.env` only)

Never commit real values. Copy names from `apps/api/.env.example`.

| Variable | Required | Purpose | Example (non-secret) |
|----------|----------|---------|----------------------|
| `WASENDER_API_KEY` | yes (live) | Bearer session key from Wasender dashboard | *(host secret)* |
| `WASENDER_API_URL` | no | Send-message endpoint | `https://www.wasenderapi.com/api/send-message` |
| `WASENDER_OTP_TTL_MINUTES` | no | OTP expiry shown to the user and stored on Account | `10` |

Config map: `apps/api/config/wasender.php`.

### Operator setup

1. Open [WasenderAPI](https://wasenderapi.com/) and connect a WhatsApp session (QR).
2. Copy the session API key into App Host `.env` as `WASENDER_API_KEY`.
3. Keep `WASENDER_API_URL` at the default unless Wasender documents a different send URL.
4. Reload PHP config: `php artisan config:clear` (or redeploy with `config:cache`).
5. Confirm the session shows **Connected** in the Wasender dashboard before customer OTP tests.

## API path (customer)

| Step | Method | Path | Auth |
|------|--------|------|------|
| Request OTP | `POST` | `/api/me/phone/request-otp` | Sanctum Bearer |
| Verify OTP | `POST` | `/api/me/phone/verify-otp` | Sanctum Bearer |

Body (JSON):

```json
{ "phone": "01012345678" }
```

```json
{ "phone": "01012345678", "code": "123456" }
```

Egyptian mobiles normalize to E.164 (`+20…`) before send. Phone is required for Vodafone Cash recharge matching even when login used email or Google.

## Staging / prod smoke (curl)

Live App Host example hostname: `https://vpn.api.muqtaren.com` (operator may use another API hostname).

Prerequisites: valid Sanctum token, Egyptian test phone that can receive WhatsApp from the linked session, and `WASENDER_API_KEY` set on the server.

```bash
export APP_BASE_URL=https://vpn.api.muqtaren.com
export TOKEN='…'          # from POST /api/login — do not commit
export SMOKE_PHONE='01XXXXXXXXX'   # your test handset

# 1) Request OTP → expect {"status":"sent",…}
curl -sS -X POST "$APP_BASE_URL/api/me/phone/request-otp" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d "{\"phone\":\"$SMOKE_PHONE\"}"

# 2) Read the 6-digit code from WhatsApp on the handset (not from logs).
# 3) Verify → expect {"status":"verified","user":{…,"phone":"+20…"}}
curl -sS -X POST "$APP_BASE_URL/api/me/phone/verify-otp" \
  -H "Authorization: Bearer $TOKEN" \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/json' \
  -d "{\"phone\":\"$SMOKE_PHONE\",\"code\":\"123456\"}"
```

Or run the helper (same contract; prompts you to paste the WhatsApp code):

```bash
export APP_BASE_URL=https://vpn.api.muqtaren.com
export SMOKE_USERNAME=… SMOKE_PASSWORD=… SMOKE_PHONE=01XXXXXXXXX
./scripts/app-host/smoke-wasender-otp.sh
```

### Expected failures

| Symptom | Check |
|---------|--------|
| `500` / `WASENDER_API_KEY is not configured` | Key missing in App Host `.env`; clear config cache |
| Request returns `sent` but no WhatsApp | Session disconnected in Wasender dashboard; wrong key; phone not E.164 Egypt |
| Verify `code` validation error | Expired (`WASENDER_OTP_TTL_MINUTES`); wrong phone; mistyped code |
| Logs show API key plaintext | Bug — keys must stay redacted; rotate immediately ([secrets-rotation.md](./secrets-rotation.md)) |

PHPUnit never calls the live API. Use `FakeWasenderClient` assertions in `MePhoneOtpTest`.

## Related

- Daily ops: [daily-checklist.md](./daily-checklist.md) §2
- SMS payment forwarder (separate): [sms-bridge-egypt.md](./sms-bridge-egypt.md)
