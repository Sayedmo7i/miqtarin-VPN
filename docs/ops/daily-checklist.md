# قائمة مراجعة التشغيل اليومية — مُقْتَرِن VPN

مرجع سريع للمشغّل في مصر (توقيت القاهرة). راجعها مرة كل يوم عمل، وعند بلاغات العملاء عن الشحن أو الاتصال.

## 0) لوحة إدارة App Host

| الفحص | المتوقع |
|-------|---------|
| عنوان اللوحة | **نفس نطاق App Host**: `https://vpn.api.muqtaren.com/admin` (أو `/admin/login`) — **بدون** نطاق أدمن جديد |
| الدخول | مستخدم `is_admin` فقط؛ غير الأدمن يُرفض |
| ليس Marzban | `https://marzban.muqtaren.com` بنية VPN فقط، وليست لوحة فوترة/شحن التطبيق |

من اللوحة: طلبات الشحن، سجل SMS، الباقات وملفات الاتصال، الحسابات/الصلاحيات، وأخطاء مزامنة اللوحة.

## 1) جسر الدفع عبر SMS (SMS Forwarder)

مرجع إعداد مصر/جنيه وتجربة الويب هوك بعيّنة: [sms-bridge-egypt.md](./sms-bridge-egypt.md). تدوير السر: [secrets-rotation.md](./secrets-rotation.md) § SMS Bridge.

| الفحص | المتوقع | إذا كان غير طبيعي |
|-------|---------|-------------------|
| آخر رسالة وصلت للويب هوك | خلال ساعات من آخر تحويل حقيقي | تأكد أن تطبيق **SMS Forwarder** شغّال على الموبايل المخصص، البطارية غير موفّرة للتطبيق، والنت شغّالة |
| عدد فشل التحليل (`failed`) | قليل أو صفر يوميًا | راجع نص الرسالة في لوحة **سجل الرسائل**؛ قد يكون تغيّر في صيغة فودافون كاش / إنستا باي |
| رسائل `awaiting_match` | تُعالج خلال ساعات مع طلبات شحن معلقة | طابق يدويًا من **طلبات الشحن المعلقة** أو اطلب من العميل إنشاء طلب بمبلغ مطابق |
| سري الويب هوك | لا يُشارك في الدردشات أو السجلات | استخدم query `secret=` أو هيدر `X-Webhook-Secret` فقط على HTTPS؛ عند الشك دوّر السر |
| دخان عيّنة (عند الشك) | `approved` / `awaiting_match` / `idempotent` | `SMS_WEBHOOK_SECRET=… ./scripts/app-host/smoke-sms-webhook.sh` ضد App Host |

**API (أدمن):** `GET /api/admin/ops/sms-bridge` — آخر ويب هوك، وعداد الفشل (24 ساعة / الإجمالي).

**واجهة الويب:** `https://vpn.api.muqtaren.com/admin/sms-logs` — ملخص الحالة أعلى الجدول (بعد دخول `/admin`).

## 2) Wasender (واتساب OTP والتنبيهات)

مرجع المفاتيح ومسار الاختبار: [wasender-otp.md](./wasender-otp.md). تدوير المفتاح: [secrets-rotation.md](./secrets-rotation.md) § Wasender.

| الفحص | المتوقع | إذا كان غير طبيعي |
|-------|---------|-------------------|
| جلسة الواتساب في لوحة Wasender | متصلة (Connected) | أعد مسح QR من [لوحة Wasender](https://wasenderapi.com/) |
| `WASENDER_API_KEY` على App Host | مضبوط في `.env` فقط (غير committed) | املأ المفتاح من لوحة Wasender ثم `config:clear`؛ لا تكتب القيمة في Git |
| OTP للعملاء | يصل خلال دقائق على واتساب | تحقق من المفتاح والجلسة؛ دخان: `./scripts/app-host/smoke-wasender-otp.sh` |
| رسائل الخطأ في Laravel | بدون مفاتيح API أو كلمات مرور | راجع `storage/logs/laravel.log` بعد أي تعديل إعدادات؛ إن تسرّب المفتاح دوّره فورًا |

## 3) مزامنة Marzban (PanelGateway)

| الفحص | المتوقع | إذا كان غير طبيعي |
|-------|---------|-------------------|
| `MARZBAN_BASE_URL` و بيانات الأدمن | صحيحة على App Host | راجع `docs/ops/panel-gateway.md` و `docs/ops/marzban-vpn-host.md` |
| آخر مزامنة ناجحة للمستخدم | `last_panel_synced_at` حديث بعد شراء/تفعيل باقة | افتح **API الأدمن:** `GET /api/admin/ops/panel-sync` لمن لديهم `last_panel_sync_error` |
| أخطاء المزامنة | لا تتراكم على نفس الحساب | أصلح Marzban ثم أعد محاولة (شراء جديد أو تقديم الطابور يعيد المزامنة) |
| تدوير سر الأدمن / تنظيف مستخدمي الدخان | بعد أي مشاركة لكلمة المرور أو بعد `muqtaren_smoke_*` | اتبع [secrets-rotation.md](./secrets-rotation.md) § Marzban — **بدون** كتابة السر في Git |

## 4) البنية التحتية (خفيفة)

- **صحة API:** `GET /api/health` → `{ "status": "ok" }` (نشر App Host: [app-host-deploy.md](./app-host-deploy.md))
- **Cloudflare / DNS:** السجل يشير لـ App Host؛ TLS ساري
- **نسخ احتياطي:** قاعدة البيانات وملف `.env` (بدون رفعها لـ Git)

## 5) نهاية اليوم

- [ ] لا طلبات شحن معلقة قديمة (> 24 ساعة) بدون تعليق
- [ ] لا تراكم ملحوظ في `sms_logs` بحالة `failed`
- [ ] لا مستخدمين بـ `last_panel_sync_error` غير مُعالَجين
- [ ] تم تسجيل أي حادثة تشغيل في سجل الفريق (توقيت القاهرة)

---

*MUQTAREN VPN — تشغيل يومي للسوق المصري؛ المصطلحات الرسمية في [GLOSSARY.md](../../GLOSSARY.md).*