# تشغيل Marzban على aaPanel بأمان (من غير لمس المواقع)

دليل عملي لتجربة **Marzban** على نفس سيرفر aaPanel اللي شغّال عليه مواقع/مشاريع، **بدون تعديل** مواقع Nginx، قواعد البيانات، أو الحاويات الحالية.

> **مهم:** ده وضع **تجربة/دخان API**. للإنتاج الراجح يبقى Marzban على **VPN Host منفصل** (ADR 0011). هنا بنشارك السيرفر بحذر فقط.

---

## 0. مبدأ الأمان: إيه اللي هنلمسه؟ وإيه لأ؟

| نلمس ✅ | ما نلمسش ❌ |
|--------|-------------|
| مجلد جديد خارج مواقع الويب (مثل `/opt/muqtaren-marzban`) | مجلدات المواقع: `/www/wwwroot/*` |
| Compose/حاوية Docker باسم خاص بالمشروع | حاوياتك الحالية (`t3code`, `cli-proxy-api`, …) |
| منافذ **جديدة وغير مستخدمة** فقط | منافذ **80 / 443** (Nginx/المواقع) |
| شبكة Docker منفصلة (اختياري) | إعدادات مواقع aaPanel، قواعد SSL للمواقع، قواعد بيانات المواقع |
| Volume Docker خاص بـ Marzban | ملفات `.env` لمشاريع ثانية |

لو اتبعت الجدول ده، المواقع والمشاريع الحالية تفضل زي ما هي.

---

## 1. تحقق سريع قبل ما تبدأ

من aaPanel أو الطرفية:

### 1.1 الموارد

- راقب الرام: عندك تقريبًا 16GB إجمالي. لو فيه حاوية تقيلة (زي `t3code`) آخذة عدة GB، تأكد إن فيه **على الأقل 1.5–2GB فاضية** قبل تشغيل Marzban.
- القرص: خليه فيه مساحة معقولة (Marzban + صورة Docker عادة أقل من بضعة GB).

### 1.2 المنافذ المستخدمة (مهم جدًا)

على السيرفر نفّذ:

```bash
ss -tulpn | grep -E ':80 |:443 |:8000 |:2087 |:2053 |:8443 |:62050 '
```

أو من aaPanel → **Security / Firewall** وشوف البورتات المفتوحة.

**قاعدة:** أي بورت هتحطه لـ Marzban لازم يكون **فاضي**.  
المواقع على aaPanel عادة ماسكة **80 و 443** — **متحطش** Marzban عليهم.

منافذ مقترحة للتجربة (غيّرها لو مستخدمة):

| الدور | منفذ مقترح على الـ Host | ملاحظة |
|------|-------------------------|--------|
| لوحة Marzban / API | `127.0.0.1:18000` → داخل الحاوية `8000` | مربوط على localhost فقط (أأمن) |
| VLESS TCP REALITY (تجربة MUQTAREN) | `8443` | SNI `ea.com` — تأكد إنه فاضي قبل النشر؛ **مش** 443 |

### 1.3 Docker شغال

من aaPanel → **Docker** → تأكد إن الحاويات تظهر (عندك بالفعل حاويات شغالة).  
تبويب **Compose** موجود = نقدر نضيف مشروع منفصل.

---

## 2. حضّر مجلد معزول (خارج المواقع)

ادخل **Terminal** من aaPanel (أو SSH)، ونفّذ **بالترتيب**:

```bash
# مجلد خارج /www/wwwroot عشان ما يتخلطش مع المواقع
sudo mkdir -p /opt/muqtaren-marzban
cd /opt/muqtaren-marzban
```

انسخ ملفات المشروع (اختَر طريقة):

### الطريقة أ — من GitHub (مفضّلة)

```bash
# لو الريبو عام أو عندك صلاحية
sudo git clone --depth 1 https://github.com/Sayedmo7i/miqtarin-VPN.git /tmp/miqtarin-VPN
sudo cp -a /tmp/miqtarin-VPN/deploy/marzban/. /opt/muqtaren-marzban/
sudo cp /tmp/miqtarin-VPN/scripts/marzban/smoke-api.sh /opt/muqtaren-marzban/
sudo chmod +x /opt/muqtaren-marzban/smoke-api.sh \
  /opt/muqtaren-marzban/ensure-vless-reality-inbound.sh
sudo mkdir -p /opt/muqtaren-marzban/data /opt/muqtaren-marzban/secrets
sudo chmod 700 /opt/muqtaren-marzban/secrets
```

### الطريقة ب — رفع يدوي

ارفع محتويات `deploy/marzban/` من جهازك إلى `/opt/muqtaren-marzban/` عبر **Files** في aaPanel  
(ملفات: `docker-compose.yml`, `.env.example`, `ensure-vless-reality-inbound.sh`, `xray_config.vless-reality.example.json`, `README.md`).

---

## 3. عدّل الإعدادات بحيث ما تلمسش المواقع

```bash
cd /opt/muqtaren-marzban
cp .env.example .env
nano .env   # أو عدّل من Files في aaPanel
```

في `.env` خلّي على الأقل:

```env
UVICORN_HOST=0.0.0.0
UVICORN_PORT=8000
SUDO_USERNAME=marzban_admin
SUDO_PASSWORD=ضع-كلمة-مرور-قوية-هنا
DOCS=True
# لازم جوه مجلد البيانات المربوط — وإلا الـ inbound يضيع مع recreate
XRAY_JSON=/var/lib/marzban/xray_config.json
SQLALCHEMY_DATABASE_URL=sqlite:////var/lib/marzban/db.sqlite3
```

**لا تضع** نفس كلمات مرور قواعد بيانات مواقعك. دي قاعدة SQLite داخل `./data` على الهوست.

حدّث `docker-compose.yml` ليكون **آمن على aaPanel** (localhost للوحة + منفذ Reality منفصل):

```yaml
# /opt/muqtaren-marzban/docker-compose.yml
name: muqtaren-marzban

services:
  marzban:
    image: gozargah/marzban:latest
    container_name: muqtaren-marzban
    restart: unless-stopped
    env_file: .env
    # مهم: ربط اللوحة على localhost فقط — المواقع على 80/443 مش بتتأثر
    ports:
      - "127.0.0.1:18000:8000"
      - "8443:8443"   # VLESS TCP REALITY فقط — مش 443
    volumes:
      # bind mount تحت /opt/muqtaren-marzban/data — يثبت xray_config عبر recreate
      - ./data:/var/lib/marzban
    networks:
      - muqtaren_marzban_net

networks:
  muqtaren_marzban_net:
    name: muqtaren_marzban_net
```

### ليه الإعداد ده آمن للمواقع؟

1. **`127.0.0.1:18000`** مش بيستبدل 80/443 — Nginx مواقعك زي ما هو.
2. **`container_name` و `name` خاصين** — مش هيتسمّوا فوق حاوية موجودة.
3. **`./data` تحت `/opt/muqtaren-marzban` فقط** — مش بيمسح volumes أو مواقع تانية.
4. **شبكة Docker منفصلة** — مش بتتصل لوحدها بمواقعك أو MariaDB المواقع.
5. **منفذ `8443` للنفق فقط** — لو مستخدم عندك، غيّره في compose + Reality inbound معًا؛ متلمسش 80/443.
---

## 4. التشغيل من aaPanel بدون لمس المشاريع

### من واجهة Docker Compose

1. aaPanel → **Docker** → تبويب **Compose** (أو Project حسب النسخة).
2. أضف مشروع جديد يشير لمسار `/opt/muqtaren-marzban`  
   **أو** من الطرفية (أوضح وأقل لمس للواجهة):

```bash
cd /opt/muqtaren-marzban
docker compose up -d
```

3. تأكد إن الحاوية طلعت لوحدها:

```bash
docker ps --filter name=muqtaren-marzban
```

لازم تشوف `muqtaren-marzban` فقط ضمن الفلتر — حاويات `t3code` وغيرها تفضل شغالة.

### لو حصل خطأ «port is already allocated»

يعني المنفذ `18000` مستخدم. غيّر السطر في compose مثلًا إلى:

```yaml
ports:
  - "127.0.0.1:18001:8000"
```

ثم:

```bash
docker compose up -d
```

**ما تحاولش** تحط `80:8000` أو `443:8000`.

---

## 5. فتح اللوحة من غير تعريض الإنترنت (موصى به)

لأن الربط على `127.0.0.1` فقط، اللوحة **مش** مفتوحة من برا السيرفر مباشرة — وده مقصود عشان الأمان وما يتعارضش مع المواقع.

من جهازك الشخصي:

```bash
ssh -L 18000:127.0.0.1:18000 root@IP_السيرفر
```

بعدين في المتصفح على جهازك:

```text
http://127.0.0.1:18000/dashboard/
```

سجّل دخول بـ `SUDO_USERNAME` / `SUDO_PASSWORD` من ملف `.env`.

Swagger (لو `DOCS=True`):

```text
http://127.0.0.1:18000/docs
```

---

## 6. اختبار الـ API (دخان) من السيرفر نفسه

على السيرفر:

```bash
cd /opt/muqtaren-marzban
export MARZBAN_BASE_URL=http://127.0.0.1:18000
export MARZBAN_ADMIN_USER=marzban_admin
export MARZBAN_ADMIN_PASS='نفس-كلمة-المرور-في-.env'
./smoke-api.sh
```

السكربت يجيب توكن ويعمل مستخدم تجريبي — **من غير** ما يعدّل مواقع aaPanel.

لربط Laravel لاحقًا على App Host (نفس السيرفر مؤقتًا):

```env
MARZBAN_BASE_URL=http://127.0.0.1:18000
MARZBAN_USERNAME=marzban_admin
MARZBAN_PASSWORD=...
```

---

## 7. VLESS TCP REALITY ثابت عبر recreate (مهم للتجربة)

### 7.1 ليه الـ inbound كان يضيع؟

لو `XRAY_JSON` مش جوّه المجلد المربوط (`/var/lib/marzban/...` → `./data`)، Marzban بيكتب `xray_config.json` جوه طبقة الحاوية.  
`docker compose up -d --force-recreate` يبدّل الحاوية → **الـ VLESS يختفي** حتى لو قاعدة SQLite فضلت.

### 7.2 بعد أول `up -d` — زرع / تأكيد الـ inbound

على السيرفر (من `/opt/muqtaren-marzban` فقط):

```bash
cd /opt/muqtaren-marzban
# يقرأ SUDO_* من .env — متطبعش كلمة المرور في الشات
./ensure-vless-reality-inbound.sh
```

السكربت يعمل:

1. يولّد (أو يعيد استخدام) مفاتيح Reality في `secrets/reality.env` بصلاحية `600` — **متترفعش للـ git**.
2. يزرع `data/xray_config.json` من القالب لو الملف فاضي (منفذ `8443`، SNI `ea.com`).
3. لو اللوحة شغّالة و VLESS ناقص: يدمج الـ inbound عبر `PUT /api/core/config`.
4. يتحقق: `GET /api/inbounds` فيه `vless` → في Create User يظهر VLESS.

مفاتيح Reality الخاصة **ما تتلصقش** في Issues / PRs / الشات. المفتاح العام فقط يجوز ذكره في ملاحظات التشغيل عند الحاجة.

### 7.3 تحقق بعد recreate

```bash
cd /opt/muqtaren-marzban
docker compose up -d --force-recreate
# استنى جاهزية اللوحة ثم:
./ensure-vless-reality-inbound.sh
```

تحقق يدوي (من السيرفر أو عبر SSH tunnel) — **بدون** طباعة كلمة مرور الأدمن في السجلّات العامة:

```bash
# احصل على توكن محليًا ثم:
curl -sS -H "Authorization: Bearer ${TOKEN}" \
  http://127.0.0.1:18000/api/inbounds
```

المطلوب: الاستجابة تتضمن مفتاح/قائمة `vless`. بعدها من اللوحة: **Create User** → بروكسي VLESS قابل للاختيار.

### 7.4 ما تعملوش

| غلط | ليه |
|-----|-----|
| `docker compose down -v` | يمسح `./data` بما فيها Reality و SQLite |
| مسح `XRAY_JSON=...` من `.env` | رجوع لمسار جوه الحاوية → ضياع بعد recreate |
| تعديل vhost موقع في aaPanel عشان 8443 | خارج نطاق التجربة؛ افتح المنفذ في Firewall فقط إن لزم |
| لمس حاويات `t3code` / مشاريع تانية | ممنوع — اشتغل دائمًا من `/opt/muqtaren-marzban` |

---

## 8. إيقاف / حذف التجربة بدون ضرر للمواقع

### إيقاف مؤقت

```bash
cd /opt/muqtaren-marzban
docker compose stop
```

### تشغيل تاني

```bash
docker compose start
# أو
docker compose up -d
```

### حذف حاوية Marzban فقط (المواقع تفضل)

```bash
cd /opt/muqtaren-marzban
docker compose down
# بيانات التجربة في ./data و ./secrets — dow دون -v يحافظ عليها
# تجنّب: docker compose down -v  (يمسح VLESS Reality + SQLite)
```

هذا **ما يحذفش** مواقع `/www/wwwroot` ولا حاويات `t3code` وغيرها.

---

## 9. أخطاء شائعة وما تعملوش

| غلط | ليه خطر | البديل |
|-----|---------|--------|
| ربط Marzban على `:80` أو `:443` | يضرب مواقع Nginx | استخدم `127.0.0.1:18000` + `8443` للنفق |
| وضع الملفات داخل `/www/wwwroot/موقع` | اختلاط مع الموقع / نشر بالغلط | `/opt/muqtaren-marzban` |
| `docker compose down` من مجلد مشروع تاني | ممكن يوقف حاويات المشروع ده | اشتغل دائمًا من `/opt/muqtaren-marzban` |
| تعديل إعدادات موقع موجود عشان Marzban | لمس إنتاج شغّال | استخدم SSH tunnel للوحة |
| فتح لوحة Marzban على الإنترنت بدون حماية | اختراق لوحة الأدمن | localhost + SSH أو لاحقًا دومين فرعي + HTTPS منفصل |
| نسيان `XRAY_JSON` تحت `./data` | ضياع VLESS بعد recreate | اتبع §7 + `ensure-vless-reality-inbound.sh` |

---

## 10. متى تنقل لسيرفر VPN منفصل؟

انقل لما:

- تبدأ تبيع باقات فعلية وتفتح منافذ نفق للعملاء، أو
- السيرفر زحمة (CPU/RAM عالية من `t3code` والمواقع)، أو
- محتاج IP “نظيف” للـ VPN بعيد عن مواقعك.

لحد ما يحصل ده: التجربة على aaPanel بالشكل أعلاه **كافية لاختبار API + PanelGateway**.

---

## 11. ملخص خطوات من سطرين

1. مجلد `/opt/muqtaren-marzban` + لوحة على **`127.0.0.1:18000`** + Reality على **`8443`** + `XRAY_JSON` تحت `./data`.  
2. `docker compose up -d` → `./ensure-vless-reality-inbound.sh` → تحقق `GET /api/inbounds` فيه `vless`.  
3. مواقع 80/443 والحاويات القديمة **متتلمّسش**.