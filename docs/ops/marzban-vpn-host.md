# Marzban على VPN Host — دليل تشغيل MUQTAREN VPN

> **الجمهور:** مشغّل/مطوّر يثبت Marzban على **VPN Host** ويفصله عن **App Host** (Laravel على aaPanel).
>
> **قرارات مرتبطة:** [ADR 0011 — فصل App Host و VPN Host](../adr/0011-split-app-host-and-vpn-host.md) · [ADR 0012 — Marzban كلوحة VPN](../adr/0012-marzban-as-vpn-panel.md)

---

## 1. لماذا سيرفرين؟

| Host | الدور | ما **لا** يُثبَّت هنا |
|------|--------|------------------------|
| **App Host** (aaPanel) | Laravel Admin/API، المتجر، المحفظة، العملاء | ❌ Marzban، ❌ Xray كلوحة |
| **VPN Host** | Marzban + Xray — مستخدمي النفق، الحصص، الانتهاء | ❌ Laravel، ❌ قاعدة بيانات التطبيق |

Laravel يتكلم مع Marzban عبر **REST API** فقط (لاحقًا عبر `PanelGateway`). العميل **لا** يفتح واجهة Marzban.

```
[Flutter / المتجر] → App Host (Laravel) → VPN Host (Marzban API) → Xray
```

---

## 2. تثبيت Marzban على VPN Host (إنتاج)

### 2.1 المتطلبات

- VPS منفصل عن App Host (راجع `docs/research/2026-12-01-vps-vs-wholesale.md`).
- Ubuntu/Debian مع root أو sudo.
- دومين يشير إلى VPN Host (للـ SSL والوحة)، أو نفق SSH للاختبار فقط.

### 2.2 التثبيت الرسمي (مُوصى به)

```bash
sudo bash -c "$(curl -sL https://github.com/Gozargah/Marzban-scripts/raw/master/marzban.sh)" @ install
```

- الملفات: `/opt/marzban` (إعدادات `.env`)، البيانات: `/var/lib/marzban`.
- أنشئ أدمن (لا تعتمد على كلمات مرور ثابتة في `.env` في الإنتاج):

```bash
marzban cli admin create --sudo
```

### 2.3 SSL والوصول للوحة

Marzban **لا** يُفتح عادةً بالـ IP فقط — تحتاج شهادة أو نفق:

1. **إنتاج:** Let's Encrypt على الدومين ثم:
   - `https://YOUR_DOMAIN:8000/dashboard/`
   - أو عكس بروكسي Nginx كما في [وثائق Marzban](https://gozargah.github.io/marzban).

2. **اختبار مؤقت (بدون دومين):**

```bash
ssh -L 8000:localhost:8000 user@VPN_HOST_IP
```

ثم المتصفح: `http://localhost:8000/dashboard/` (النفق يتقطع عند إغلاق SSH).

### 2.4 تفعيل توثيق API (`DOCS=True`)

Laravel والسكربتات تحتاج OpenAPI/Swagger:

```bash
sudo nano /opt/marzban/.env
```

أضف أو عدّل:

```env
DOCS=True
```

ثم أعد تشغيل Marzban (حسب طريقة التثبيت):

```bash
marzban restart
# أو: docker compose restart (إن كان التثبيت Docker عبر السكربت)
```

تحقق:

- `https://YOUR_DOMAIN:8000/docs` (أو عبر نفق SSH على localhost)

> **أمان:** في الإنتاج يمكن إبقاء `DOCS=False` على الواجهة العامة وفتح `/docs` عبر VPN أو IP مسموح فقط عبر Nginx.

---

## 3. الحصول على توكن الأدمن (curl دقيق)

النقطة: `POST /api/admin/token`  
نوع الجسم: `application/x-www-form-urlencoded`

```bash
curl -sS -X POST 'https://YOUR_DOMAIN:8000/api/admin/token' \
  -H 'Accept: application/json' \
  -H 'Content-Type: application/x-www-form-urlencoded' \
  --data-urlencode 'username=ADMIN_USERNAME' \
  --data-urlencode 'password=ADMIN_PASSWORD' \
  --data-urlencode 'grant_type=password' \
  --data-urlencode 'scope=' \
  --data-urlencode 'client_id=' \
  --data-urlencode 'client_secret='
```

الاستجابة المتوقعة (مثال):

```json
{"access_token":"<JWT>","token_type":"bearer"}
```

استخدم القيمة في الهيدر:

```http
Authorization: Bearer <access_token>
```

---

## 4. إنشاء مستخدم وقراءته (smoke للتكامل)

### 4.1 إنشاء مستخدم

`POST /api/user` — JSON

```bash
TOKEN='<access_token من الخطوة السابقة>'

curl -sS -X POST 'https://YOUR_DOMAIN:8000/api/user' \
  -H "Authorization: Bearer ${TOKEN}" \
  -H 'Content-Type: application/json' \
  -d '{
    "username": "customer_demo_01",
    "status": "active",
    "proxies": { "vless": {} },
    "inbounds": {},
    "data_limit": 0,
    "expire": 0
  }'
```

- `data_limit` بالبايت (`1073741824` = 1 GB).
- `expire` = Unix UTC؛ `0` = بدون انتهاء في كثير من الإعدادات.
- عدّل `inbounds` حسب تاجات الـ inbound في `xray_config.json` على VPN Host.

### 4.2 قراءة مستخدم

`GET /api/user/{username}`

```bash
curl -sS -X GET 'https://YOUR_DOMAIN:8000/api/user/customer_demo_01' \
  -H "Authorization: Bearer ${TOKEN}" \
  -H 'Accept: application/json'
```

### 4.3 سكربت جاهز في المستودع

من جذر المشروع:

```bash
export MARZBAN_BASE_URL=https://YOUR_DOMAIN:8000
export MARZBAN_ADMIN_USER='...'
export MARZBAN_ADMIN_PASS='...'
./scripts/marzban/smoke-api.sh
```

---

## 5. Docker محلي (تطوير / smoke فقط — ليس بديل إنتاج VPN Host)

للمهندسين بدون VPS بعد:

```bash
cd deploy/marzban
cp .env.example .env
# عدّل SUDO_PASSWORD
docker compose up -d
```

ثم:

```bash
export MARZBAN_BASE_URL=http://127.0.0.1:8000
export MARZBAN_ADMIN_USER=marzban_admin
export MARZBAN_ADMIN_PASS='...'
../../scripts/marzban/smoke-api.sh
```

اللوحة: `http://127.0.0.1:8000/dashboard/` · API docs: `http://127.0.0.1:8000/docs`

> Xray داخل حاوية bridge قد يحتاج ضبط إضافي للنفق الحقيقي؛ هدف هذا المسار **API smoke** وليس إنتاج اتصالات.

---

## 6. ربط Laravel (App Host) — تذكير

- نشر App Host (موقع aaPanel أو VPS منفصل): [app-host-deploy.md](./app-host-deploy.md).
- متغيرات بيئة على App Host (إنتاج MUQTAREN):  
  `MARZBAN_BASE_URL=https://marzban.muqtaren.com`  
  مع `MARZBAN_ADMIN_USER` / `MARZBAN_ADMIN_PASS` و`MARZBAN_VLESS_INBOUNDS` (افتراضي `VLESS TCP REALITY`).  
  التفاصيل: [panel-gateway.md](./panel-gateway.md). **لا** تضع كلمات المرور في Git.
- **لا** تنسخ Marzban داخل `apps/api` أو داخل حاوية Marzban.
- خريطة الحسابات: [ADR 0014 — مستخدم Marzban واحد لكل Account](../adr/0014-one-marzban-user-per-account.md).

---

## 7. نسخ احتياطي سريع

- `/var/lib/marzban` (قاعدة البيانات والشهادات).
- `/opt/marzban/.env` و `xray_config.json`.

```bash
marzban backup   # بعد تثبيت marzban-scripts
```

لتجربة MUQTAREN تحت `/opt/muqtaren-marzban`: احتفظ بـ `./data` و `./secrets/reality.env` (صلاحية 600).  
ثبّت VLESS TCP REALITY (`8443`, SNI `ea.com`) عبر `ensure-vless-reality-inbound.sh` — انظر `docs/ops/marzban-aapanel-safe-guide.md` §7 و `deploy/marzban/README.md`.
---

## 8. مراجع

- Marzban README: https://github.com/Gozargah/Marzban
- API (بعد `DOCS=True`): `/docs` على نفس منفذ اللوحة
- مقارنة 3X-UI: `docs/research/2026-12-01-marzban-vs-3xui.md`
- أدوات المشروع: `docs/TOOLING-AND-SKILLS.md` § 3.1