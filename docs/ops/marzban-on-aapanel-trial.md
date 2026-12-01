# تجربة Marzban على نفس سيرفر aaPanel (تجربة فقط)

القرار المعماري الأصلي: **App Host** (Laravel/aaPanel) منفصل عن **VPN Host** (Marzban).  
لكن للتجربة السريعة على سيرفرك الحالي (Docker داخل aaPanel): **ينفع**.

## متى ينفع؟
- Docker شغال في aaPanel (Compose متاح).
- فيه RAM فاضية معقولة (يفضّل ≥2GB حرة بعد حاوياتك الحالية).
- جرّب دخان API فقط قبل فتح منافذ العملاء.

## تحذيرات على سيرفرك الحالي
- حاوية ثقيلة زي `t3code` قد تستهلك عدة GB من الرام وCPU عالي — راقب الموارد قبل `compose up`.
- منافذ Xray (مثل 443/8443) قد تتعارض مع مواقع Nginx على aaPanel — اختَر بورتات غير مستخدمة للتجربة.
- لا تفتح لوحة Marzban على الإنترنت بدون HTTPS + كلمة مرور قوية.
- للإنتاج: انقل Marzban لـ VPS مستقل (ADR 0011).

## خطوات سريعة (aaPanel → Docker → Compose)
1. ارفع/انسخ مجلد `deploy/marzban` للسيرفر.
2. `cp .env.example .env` وعدّل `SUDO_USERNAME` / `SUDO_PASSWORD`.
3. من تبويب **Compose** أو الطرفية:
   ```bash
   cd deploy/marzban
   docker compose up -d
   ```
4. لوحة محلية: `http://127.0.0.1:8000/dashboard/` (أو عبر SSH tunnel).
5. نفّذ `scripts/marzban/smoke-api.sh` بعد ضبط `MARZBAN_*`.

مرجع أوفى: `docs/ops/marzban-vpn-host.md` و `docs/ops/panel-gateway.md`.
