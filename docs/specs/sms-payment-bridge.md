# مواصفة نظام الدفع التلقائي عبر SMS
## Vodafone Cash + InstaPay (Language-Agnostic Spec)

> Canonical product-owner spec for this repo (2026-12-01).  
> ADR: `docs/adr/0004-sms-bridge-wallet-recharge.md`  
> لا يعتمد على إطار أو منصة معيّنة — يصف الفكرة، التدفق، الجداول، قواعد المطابقة، وصيغ الرسائل فقط.

---

## 1. الفكرة العامة

فودافون كاش وإنستاباي **لا يوفران API رسمي** للشحن التلقائي في هذا النمط.

الحل العملي:

1. العميل يحوّل يدوياً لمحفظتك / حسابك البنكي.
2. رسالة SMS تأكيد تصل على هاتف أندرويد مرتبط بنفس المحفظة/الحساب.
3. تطبيق على الهاتف (مثل SMS Forwarder) يرسل نص الرسالة فوراً إلى Webhook على سيرفرك.
4. السيرفر يقرأ الرسالة (Regex)، يستخرج المبلغ ورقم المرسل ورقم العملية، ويطابقها بطلب دفع معلّق، ثم يعتمد الدفع ويشحن الرصيد تلقائياً.

```
Customer Transfer
      ↓
Bank / Vodafone SMS → Android Phone
      ↓
SMS Forwarder (POST JSON)
      ↓
Your Webhook Endpoint
      ↓
Parse → Match pending order → Credit wallet → Notify
```

---

## 2. المتطلبات التشغيلية

| المتطلب | السبب |
|---|---|
| هاتف أندرويد دائم التشغيل | يستقبل رسائل التحويل |
| شريحة/حساب مرتبط بالمحفظة أو البنك المستلم | مصدر SMS الرسمي |
| تطبيق إعادة توجيه SMS (مثل SMS Forwarder) | يحوّل الرسالة إلى HTTP POST |
| اتصال إنترنت دائم + شاحن | حتى لا يتوقف الاستقبال |
| استثناء التطبيق من Battery Optimization + Autostart | أندرويد يغلق التطبيقات في الخلفية |
| رابط Webhook عام + مفتاح سرّي | استقبال آمن من الهاتف فقط |

رابط تحميل مقترح:  
https://play.google.com/store/apps/details?id=com.idrod.smsforwarder

---

## 3. نموذج البيانات المقترح (محايد عن اللغة)

### 3.1 جدول بوابات الدفع `payment_gateways`

| الحقل | النوع المقترح | الوصف |
|---|---|---|
| `id` | int PK | معرف الحساب |
| `name` | string | اسم عرضي |
| `code` | string | `vodafone_cash` أو `instapay` |
| `is_active` | bool | تفعيل/إيقاف |
| `webhook_secret` | string | سر التحقق من الـ Webhook |
| `phone` / `account_identifier` | string | رقم المحفظة أو آخر أرقام الحساب |
| `bank_type` | string nullable | لإنستاباي: مثل `banque_misr` أو generic |
| `instapay_username` | string nullable | عنوان IPA إن وُجد |
| `account_holder` | string nullable | اسم المستفيد |
| `notes` | text nullable | ملاحظات للعميل |

يمكن دعم أكثر من حساب لنفس النوع (عدة محافظ فودافون / عدة حسابات بنكية).

### 3.2 جدول طلبات الشحن `recharge_requests`

| الحقل | النوع المقترح | الوصف |
|---|---|---|
| `id` | int PK | |
| `user_id` | int | صاحب الطلب |
| `amount` | decimal | المبلغ بعملة محفظتك الداخلية |
| `transfer_name` | string | رقم هاتف المرسل (مهم للمطابقة) |
| `gateway_code` | string | مثال: `vodafone_cash:5` (النوع + id الحساب) |
| `status` | enum | `pending` / `approved` / `rejected` / ... |
| `payment_intent_id` | string nullable | رقم العملية من SMS (لمنع التكرار) |
| `notes` | text nullable | |
| `created_at` / `updated_at` / `processed_at` | datetime | |

### 3.3 جدول لوجات الرسائل `sms_logs`

| الحقل | النوع المقترح | الوصف |
|---|---|---|
| `id` | int PK | |
| `channel` | string | ثابت مثل `sms_webhook` |
| `sender` | string | رقم/اسم مرسل SMS الأصلي |
| `content` | text | نص الرسالة كاملاً |
| `status` | string | `pending` / `success` / `failed` / `awaiting_match` |
| `metadata` | JSON | المبلغ المستخرج، رقم المرسل، المرجع، gateway، ... |
| `error_message` | text nullable | |
| `created_at` | datetime | |

### 3.4 جدول أسعار العملات (اختياري)

لو عملة SMS مختلفة عن عملة المحفظة: `code` + `rate`. لو نفس العملة: تجاهل التحويل.

### 3.5 دفتر المحفظة

تحديث رصيد المستخدم + قيد حركة إيداع مرتبط بـ `recharge_request_id` ورقم العملية.

---

## 4. إعداد SMS Forwarder

### 4.1 رابط الـ Webhook

```
https://YOUR_DOMAIN/webhooks/sms-payment?gateway=vodafone_cash&secret=YOUR_SECRET
https://YOUR_DOMAIN/webhooks/sms-payment?gateway=instapay&secret=YOUR_SECRET
```

- Method: `POST`
- Content-Type: `application/json`

### 4.2 قالب JSON المقترح

```json
{
  "from": "{{from}}",
  "content": "{{body}}",
  "sent_time": "{{time}}"
}
```

الحقول التي يجب أن يقرأها السيرفر (أيّها وُجد):

- المرسل: `from` | `sender` | `phone`
- النص: `content` | `text` | `message` | `msg`

### 4.3 قواعد التوجيه (Rules)

| البوابة | فلتر المرسل المقترح |
|---|---|
| Vodafone Cash | `Vodafone` أو `VodafoneCash` أو `VF-Cash` |
| InstaPay | اسم البنك المستلم: `BanqueMisr` / `NBE` / `CIB` ... |

ملاحظة: تطبيق InstaPay نفسه غالباً لا يرسل SMS؛ البنك المستلم هو من يرسل رسالة الإيداع.

---

## 5. Endpoint الـ Webhook — العقد (Contract)

### Input

- Query: `gateway` = `vodafone_cash` | `instapay` ; `secret`
- أو Header: `X-Webhook-Secret`
- Body JSON: نص الرسالة + المرسل

### خطوات المعالجة بالترتيب

1. تحقق من JSON صالح ووجود نص الرسالة و`gateway`.
2. اجلب إعدادات البوابة (بالـ webhook_secret أو code).
3. ارفض إذا البوابة غير موجودة/غير مفعّلة أو السرّ خاطئ.
4. سجّل الرسالة الخام في `sms_logs`.
5. Parse حسب نوع البوابة (قسم 6).
6. إن فشل الـ parse → `failed` + `422`.
7. ابحث عن طلب `pending` مناسب (قسم 7).
8. إن وُجدت مطابقة → اعتماد مالي ذرّي: زد الرصيد، `approved`، احفظ `payment_intent_id`، قيد محفظة، لوج `success`، إشعار.
9. وإلا → `awaiting_match` مع metadata.

---

## 6. قواعد استخراج البيانات من SMS (Regex Specs)

### 6.1 Vodafone Cash

استخرج: `amount` + `senderDetail` (`01xxxxxxxxx`) + `referenceId`.

EN:
```
/Received EGP\s*([\d.]+)\s*from\s*(?:002)?(01\d{9})[\s\S]*?Ref:\s*(\d+)/i
```

AR:
```
/تم استلام مبلغ\s*([\d.]+)\s*جنيه\s*من\s*(?:رقم\s*)?(01\d{9})[\s\S]*?رقم العملية:\s*(\d+)/
```

### 6.2 InstaPay — بنك مصر (`banque_misr`)

```
/تم\s*اضافة\s*مبلغ\s*([\d.]+)\s*(?:EGP|جم)?\s*الى\s*حساب\s*رقم\s*(?:xxx)?(\d+)/i
```

لو لا يوجد رقم عملية: مرجع داخلي `BM-{timestamp}`.

### 6.3 InstaPay — قارئ عام

```
/(?:إضافة مبلغ|استلام|Received EGP|إضافة رصيد)\s*([\d.]+)/i
```

مرجع داخلي: `IP-{timestamp}`. اجعل parsers قابلة للتوسعة لكل بنك.

---

## 7. منطق المطابقة (Matching Rules)

نافذة زمنية مقترحة للطلبات المعلقة عند وصول SMS: **آخر ساعتين**.

### 7.1 Vodafone Cash — ترتيب الأولوية

1. مطابقة برقم الهاتف (`senderDetail` ↔ `transfer_name`)
2. مطابقة بالمبلغ (مع تسامح صغير إن لزم)
3. Fallback أضعف: أقدم pending لنفس البوابة (بحذر)
4. وإلا `awaiting_match` (أو خيار متقدم: مستخدم بنفس رقم الهاتف)

### 7.2 InstaPay

- pending بنفس البوابة ونفس المبلغ داخل النافذة؛ عند التعدد خذ الأقدم أو ارفض الغموض.
- شجّع مبالغ فريدة قليلاً لتقليل التصادم.

### 7.3 Idempotency

لو `referenceId` مستخدم في طلب `approved` → لا تعتمد مرة أخرى. خزّن في `payment_intent_id` (يفضّل unique).

---

## 8. سباق التوقيت: الرسالة قبل الطلب (Retroactive Match)

عند إنشاء Recharge Request `pending`: ابحث في `sms_logs` عن `awaiting_match` (مثلاً آخر 3 أيام)، طبّق نفس القواعد، تجاهل مراجع مستخدمة، وإن وُجدت مطابقة اعتمد فوراً.

اختياري: زر «تحقق من التحويل» من واجهة العميل.

---

## 9. إنشاء طلب الشحن من جهة العميل (Contract)

Input: `amount` + gateway + `senderDetail` (إلزامي لفودافون) + إيصال اختياري.

سلوك: تحقق بوابة → خزّن `gateway_code` كـ `code:id` → أنشئ pending → مطابقة عكسية فوراً → أرجع إن تم الاعتماد تلقائياً أم ما زال معلقاً.

---

## 10. الاعتماد المالي الذرّي

داخل transaction واحدة: قراءة رصيد → إضافة مبلغ → approved + مرجع + processed_at → قيد محفظة → تحديث لوج SMS → بعد commit إشعار.

---

## 11. مسار يدوي احتياطي

Admin يعتمد/يرفض يدوياً عند فشل Regex أو انقطاع الهاتف/الإنترنت. إيصال صورة كنسخة احتياطية.

---

## 12. قائمة بناء سريعة

```
[ ] payment_gateways + webhook_secret
[ ] recharge_requests (pending/approved + payment_intent_id)
[ ] sms_logs + metadata JSON
[ ] POST /webhooks/sms-payment?gateway=&secret=
[ ] Parsers: Vodafone EN/AR + Banque Misr + Generic
[ ] Matching: phone → amount → awaiting_match
[ ] Retroactive match عند إنشاء الطلب
[ ] Idempotency على referenceId
[ ] Credit wallet داخل transaction
[ ] SMS Forwarder + Unrestricted battery
[ ] مسار اعتماد يدوي احتياطي
```

---

## 13. مخاطر ونصائح تصميم

1. هشاشة صيغة SMS — parsers قابلة للإضافة/التعديل.
2. نقطة فشل واحدة (الهاتف) — راقب وصول Webhooks.
3. غموض المطابقة بالمبلغ فقط (InstaPay).
4. أمان: secret قوي، HTTPS، ويفضّل IP allowlist.
5. خصوصية لوجات SMS.
6. لا توسّع تسامح المبلغ أكثر من اللازم.
7. اختبار بـ ngrok/نفق عام أثناء التطوير.

---

## 14. Happy Path

Admin يضيف بوابة → Forwarder يوجّه SMS → Customer ينشئ Recharge Request → يحوّل → SMS → parse/match → Wallet يزيد → إشعار.

بديل: التحويل قبل الطلب → `awaiting_match` → مطابقة عكسية عند إنشاء الطلب.

---

## 15. ملخص تنفيذي

هذا **جسر SMS → Webhook → Matcher → Wallet Credit**، وليس تكاملاً بنكياً رسمياً.
