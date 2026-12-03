# MUQTAREN VPN — خطة إنشاء الموقع وبوابة بيع الكونفجات وتحميل التطبيق ولوحة الإدارة (`apps/web`)

**الحالة:** معتمد للتنفيذ المرحلي (تم الحسم عبر `$grill-with-docs` + `$impeccable shape` + `$domain-modeling` + `$security-audit`)  
**المراجع الأساسية:** `GLOSSARY.md` · `docs/DECISIONS.md` (D1–D21) · `docs/adr/0017` · `docs/adr/0018` · `docs/adr/0019` · `muqtaren-brand`

---

## 1. ملخص القرارات المعمارية والنطاقات المعتمدة (Settled Decisions)

| المحور | القرار المعتمد | المرجع |
|---|---|---|
| **الموقع الرئيسي وبوابة العملاء** | `https://vpn.muqtaren.com/` (`apps/web` — Next.js App Router + TypeScript + Tailwind CSS) | [ADR 0017](adr/0017-nextjs-web-portal-and-storefront.md) |
| **الخادم البرمجي (Pure JSON API)** | `https://vpn.api.muqtaren.com/` (`apps/api` — Laravel 13 API صرف `/api/*` + `/up` فقط، مع سحب صفحات Blade بعد اكتمال التكافؤ) | [ADR 0019](adr/0019-pure-api-and-isolated-admin-domain.md) |
| **لوحة الإدارة المعزولة** | `https://admin.vpn.muqtaren.com/` (تُبنى في `apps/web` مع عزل النطاق/Origin وبوابة Cloudflare Zero Trust وصلاحيات Admin صارمة) | [ADR 0019](adr/0019-pure-api-and-isolated-admin-domain.md) |
| **بيع الكونفجات (Export Profile)** | بوابة عملاء متكاملة على `vpn.muqtaren.com/portal` مرتبطة بنفس **Account** و**Wallet** و**Entitlement Queue**: تسجيل/دخول + شحن فودافون كاش / إنستاباي (SMS Bridge) + شراء **Package** + استخراج **Export Profile** (`vless://` + Subscription + QR) لـ iOS و NetMod و v2raytun و v2rayNG | [ADR 0018](adr/0018-web-export-profile-and-managed-releases.md) |
| **روابط التحميل** | مركز تحميل على `vpn.muqtaren.com/download` مُدار من `admin.vpn.muqtaren.com/releases` (`AppRelease`: Android `.apk` و Windows `.exe`/`.msix` مع SHA-256 وسجل الإصدارات) + مرآة GitHub Releases + دليل وروابط iOS (`v2raytun` / `Streisand`) | [ADR 0018](adr/0018-web-export-profile-and-managed-releases.md) |
| **الأصول الرسمية للعلامة** | الأصول الثمانية الرسمية محفوظة في [`assets/brand/`](../assets/brand/) وجاهزة للنسخ إلى `apps/web/public/assets/brand/` | القسم 2.1 أدناه |

---

## 2. موجز التصميم وتجربة المستخدم (`impeccable shape` Brief)

### أنماط الزائر (Surface Modes)
- **Persuade (`vpn.muqtaren.com/` · `/packages` · `/download`)**: الزائر المصري يبحث عن خدمة VPN موثوقة وسريعة أو كونفج VLESS جاهز بدون تعقيد. الهدف: فهم الميزة خلال ثوانٍ، مقارنة الباقات بالجنيه المصري، تحميل التطبيق أو الشراء فوراً.
- **Operate (`vpn.muqtaren.com/portal/*` · `/login` · `/register` و `admin.vpn.muqtaren.com/*`)**: العميل أو المشرف ينفّذ مهمة محددة (شحن المحفظة، شراء باقة، نسخ رابط Export Profile أو مسح QR، أو إدارة الباقات والشحنات والإصدارات). الأولوية للوضوح والسرعة ومنع الأخطاء.
- **Read (`vpn.muqtaren.com/guides/*`)**: شروحات تشغيل واضحة خطوة بخطوة (تثبيت Android APK، تشغيل Windows، استيراد Export Profile على iOS `v2raytun` / `NetMod`، التحقق من SHA-256، الأسئلة الشائعة).

### 2.1 الأصول الرسمية للعلامة (`assets/brand/`)
تم حفظ الأصول الرسمية الـ 8 المعتمدة من المالك في [`assets/brand/`](../assets/brand/):
- `logo-horizontal.svg` + `logo-horizontal.png` (للهيدر الفاتح)
- `logo-horizontal-white.svg` + `logo-horizontal-white.png` (للهيدر الداكن / خلفيات Pine و Obsidian)
- `muqtaren-symbol.svg` + `muqtaren-symbol-white.svg` (الرمز المنفرد)
- `favicon.svg` + `favicon.png` (أيقونة المتصفح و PWA)

> **تنبيه تقني مهم (تم التحقق منه عند فحص الـ SVG):** ملفا `logo-horizontal.svg` و `logo-horizontal-white.svg` يستخدمان وسوم `<text>` حية تعتمد على `Tajawal-Bold` و `Inter18pt-Bold`. لذلك يجب تحميل خطي `Tajawal` و `Inter` محلياً في `apps/web` قبل عرض الشعار، مع إتاحة `logo-horizontal.png` و `logo-horizontal-white.png` كنسخة احتياطية ثابتة في رسائل البريد وبطاقات Open Graph والبيئات التي لا تدعم حقن الخط داخل SVG.

### الثوابت البصرية (`muqtaren-brand`)
- **الألوان**:
  - الوضع الفاتح: `--mq-canvas: #F8FAFC`، `--mq-pine: #0F4C3A` (النصوص الخضراء العادية + الهيدر)، `--mq-emerald: #22C55E` (الأزرار التفاعلية مع نص `--mq-obsidian: #081B14` بتباين 7.83:1)، `--mq-gold: #F6C667` (الشارات)، `--mq-text: #1F2937`.
  - الوضع الداكن (Obsidian stack): `--mq-obsidian: #081B14` (خلفية)، `--mq-surface: #0E261D` (البطاقات)، `--mq-elevated: #133327` (النوافذ والقوائم)، حدود `1px` خفيفة بدون `box-shadow` ثقيل أو نيون.
  - **ممنوع**: ألوان مخترعة خارج `DESIGN.md`، نص أبيض صغير على Emerald (يفشل WCAG AA)، أو استخدام `#16A34A` للنصوص العادية على خلفية فاتحة.
- **الخطوط**: `Tajawal` للعربية (`letter-spacing: 0` + `liga/calt`)، `Inter` للإنجليزية والأرقام والروابط التقنية، `Space Grotesk` لأسماء الوحدات بعد الشعار فقط.
- **الأيقونات**: **Lucide** فقط (`24×24`, `stroke-width: 1.75`) — يُمنع خلط عائلات الأيقونات عند التسليم.
- **الاتجاه والتجاوب**: RTL أولاً بخصائص منطقية فقط (`margin-inline-start`, `padding-inline-end`)، أهداف لمس ≥ `44px` ويب / `48px` موبايل، حواف `8px` / `12px`، وحركة حادة (`150–200ms`, `cubic-bezier(0.16, 1, 0.3, 1)`) محمية بـ `prefers-reduced-motion`.

---

## 3. خريطة النطاقات والصفحات (Domains & Sitemap)

### أ) النطاق العام وبوابة العملاء: `https://vpn.muqtaren.com/`
| المسار | النمط | المحتوى والوظائف الأساسية |
|---|---|---|
| `/` | Persuade | **Landing Page**: عرض القيمة المباشر لمصر، معاينة تفاعلية لتجربة الاتصال بنقرة واحدة، الباقات المميزة، طرق الدفع المصرية (Vodafone Cash / InstaPay)، وروابط التحميل السريعة. |
| `/packages` | Persuade | **كتالوج الباقات (Storefront)**: عرض كل الباقات النشطة من `GET /api/public/packages` (`traffic_quota_gb`, `duration_days`, `concurrent_connection_limit`, `price_egp`) مع حاسبة اختيار وCTA واضح للشراء أو التحميل. |
| `/download` | Persuade | **مركز تحميل التطبيق**: Android (`.apk` مباشر + GitHub mirror + رقم الإصدار + الحجم + SHA-256 + سجل التحديثات)، Windows (`.exe`/`.msix` + SHA-256)، وiOS (توجيه ذكي نحو **Export Profile** + روابط App Store لـ `v2raytun` و `Streisand`). |
| `/guides/*` | Read | **أدلة الاستخدام والدعم**: شرح الشحن عبر فودافون كاش وإنستاباي، تشغيل Export Profile على iOS/NetMod/v2rayNG، سياسة تعدد الجلسات، والتحقق من بصمة SHA-256. |
| `/login` · `/register` | Operate | دخول وتسجيل الحساب (اسم مستخدم + كلمة مرور، أو Google OAuth)، مع توثيق الهاتف عبر WhatsApp OTP (Wasender). |
| `/portal` | Operate | **بوابة العميل (Customer Web Portal)**: رصيد المحفظة بالـ EGP، إنشاء طلب شحن (`Vodafone Cash` / `InstaPay`)، شراء باقة فوري، طابور الباقات، وبطاقة **Export Profile** (نسخ `vless://` + عرض QR Code + رابط الاشتراك). |

### ب) لوحة الإدارة المعزولة: `https://admin.vpn.muqtaren.com/`
تعمل من نفس codebase `apps/web` عبر host-based routing في Next.js Middleware (عزل تام عن مسارات العملاء مع تفعيل Cloudflare Zero Trust):
- `/login`: دخول المشرف (Sanctum token بقدرة `admin` محفوظ في كوكي `mq_admin_session` المستقل).
- `/`: **لوحة المؤشرات** (KPIs، الشحنات المعلقة، حالة SMS Bridge، حالة مزامنة Marzban).
- `/recharges` و `/sms-logs`: مراجعة طلبات الشحن والموافقة/الرفض اليدوي وفحص سجل الرسائل الواردة.
- `/packages`: إنشاء وتعديل وتفعيل الباقات وإعدادات **Connection Profile** لكل باقة.
- `/releases`: إدارة **App Releases** (Android/Windows/iOS guide، الروابط، الحجم، SHA-256، وتفعيل الإصدار الأحدث).
- `/accounts` و `/panel-sync`: استعراض حسابات العملاء والأرصدة وحالة المزامنة مع Marzban.

### ج) الخادم البرمجي الصرف: `https://vpn.api.muqtaren.com/`
- يقدم `/api/*` (JSON فقط) + `/up` (فحص جاهزية Laravel).
- يتم إزالة `welcome.blade.php` ومسارات `/admin/*` من `routes/web.php` ومجلد `resources/views/admin` فور التحقق من تكافؤ لوحة `admin.vpn.muqtaren.com` ونجاح اختبارات API.

---

## 4. خطة استخدام الـ 29 مكتبة وموقع UI (مع حوكمة `muqtaren-brand`)

تُلزم قواعد `muqtaren-brand` بـ: **(1) حد أقصى 3 مكتبات لكل مهمة/صفحة**، **(2) التوريد المحلي (No CDN)**، **(3) فحص الترخيص واستبعاد أي Pro مدفوع**، **(4) إعادة الثيم الكامل بـ `--mq-*` وRTL وLucide فقط**.

### أ) النواة الأساسية الموحّدة في `apps/web` (Core Stack)
1. **[shadcn/ui](https://ui.shadcn.com/)** (MIT): الأساس الفعلي لكل مكونات الموقع ولوحة الإدارة (`Button`, `Card`, `Dialog`, `Sheet`, `Tabs`, `DataTable`, `Badge`, `Form`, `Toast`) مملوكة بالكود داخل `apps/web/components/ui`.
2. **[Radix UI](https://www.radix-ui.com/)** (MIT): طبقة الوصولية (Accessibility/ARIA/RTL) خلف مكونات `shadcn/ui`.
3. **[Lucide](https://lucide.dev/)** (ISC): مكتبة الأيقونات الوحيدة المعتمدة للإنتاج (`24×24`, `stroke-width: 1.75`).

### ب) إضافات التسويق والحركة وبوابة الإدارة الانتقائية (بحد أقصى 3 مكتبات للمهمة الواحدة، معزولة ومُعاد ثيمها)
4. **[21st.dev](https://21st.dev/)** (MIT — تحقق لكل مكون): مصادر أقسام الهيرو والـ Bento ومقارنة الباقات على `/` و `/packages`.
5. **[Tailark](https://tailark.com/)** (MIT): قوالب أقسام تسويقية متجاوبة مع Tailwind (Header, Pricing, FAQ, Footer) تُكيَّف للعربية RTL.
6. **[Origin UI](https://originui.com/)** (MIT): حقول الإدخال المتقدمة (OTP input، حقل نسخ رابط Export Profile، أزرار التبديل، التنبيهات، فلاتر الجداول) في `/portal` و `admin.vpn.muqtaren.com`.
7. **[Kibo UI](https://kibo-ui.com/)** (MIT — تحقق لكل بلوك): بلوكات متوافقة مع shadcn للـ QR / Copy / Status badges / Stepper.
8. **[Magic UI](https://magicui.design/)** (MIT): تأثيرات خفيفة محسوبة (`ShimmerButton`, `BentoGrid`, `BorderBeam` هادئ) محصورة داخل `prefers-reduced-motion` وبدون نيون مفرط.
9. **[ui.aceternity.com](https://ui.aceternity.com/)** (تحقق لكل مكون — مجاني فقط): بحد أقصى مكون واحد للـ Hero Spotlight أو التدرج المعماري على `/` فقط، بدون GPU ثقيل.
10. **[React Bits](https://reactbits.dev/)** (MIT): حركات نصية/دخول خفيفة تُستخدم باعتدال في صفحة الهبوط.
11. **[Uiverse](https://uiverse.io/)** (MIT — CSS-only): مؤشرات تحميل ومفاتيح CSS خالصة يمكن استخدامها بدون JS إضافي.
12. **[coss.com/ui](https://coss.com/ui)** (MIT — `github.com/cosscom/ui`, مبنية على Base UI + Tailwind): مصدر نظيف لمكونات نماذج الدفع/التسعير والـ Empty States في `/portal` و `admin.vpn.muqtaren.com`، تُنسخ مكوناتها وتُعاد ثيمتها لـ `--mq-*`.
13. **[UI Moments](https://guanmo-ai.github.io/ui-moments/)** (MIT — `github.com/guanmo-ai/ui-moments`): معرض تفاعلي مجاني لحركات دقيقة عالية الاستجابة (`Ink Switch` · `Leaf Tabs` · `Odometer Stepper` · `Plan Picker` · `Download Ring` · `Copy Button` · `Tide Progress` · `Hold to Confirm` · `Step Track` · `Breath Orb`) بدعم مدمج للوحة المفاتيح والثيم الداكن وتقليل الحركة (`prefers-reduced-motion`).

### ج) مراجع تصميمية وبحثية فقط (Lookup / Design Reference — لا تُشحن كحزم runtime)
13. **[Tabler Icons](https://tabler.io/icons)** (MIT): للبحث عن أفكار أشكال الأيقونات ثم إعادة رسمها/مطابقتها بمواصفات Lucide.
14. **[Icônes](https://icones.js.org/)** (تراخيص متنوعة): لتصفح المفردات البصرية للأيقونات فقط قبل اختيار ما يقابلها في Lucide.
15. **[getcssscan CSS Box Shadow](https://getcssscan.com/css-box-shadow-examples)** (فحص فقط): مرجع للظلال الفردية الخفيفة جداً (`< 4px blur`) في الوضع الفاتح فقط.
16. **[getcssscan CSS Buttons](https://getcssscan.com/css-buttons-examples)** (فحص فقط): مرجع لردود الفعل الدقيقة للأزرار مع الالتزام بـ `44px` و `--mq-emerald` / `--mq-obsidian`.
17. **[Untitled UI](https://www.untitledui.com/)** (⚠️ طبقة Pro مدفوعة): مرجع بصري للتسعير والجداول من الطبقة المجانية فقط — ممنوع شحن أي مكون Pro.
18. **[Align UI](https://www.alignui.com/)** (تحقق من الترخيص): مرجع أنماط لوحات العملاء والإدارة فقط.

### د) مكتبات مستبعدة من حزمة الموقع لمنع التضارب والانتفاخ (أو محجوزة لسياقات منفصلة)
19. **[Base UI](https://base-ui.com/)** (MIT): تُستخدم فقط بشكل معزول عبر أنماط منسوخة من `coss.com/ui` عند الحاجة دون مزجها داخل نفس المكون مع Radix.
20. **[React Aria](https://react-spectrum.adobe.com/react-aria/)** (Apache 2.0): يُرجأ فقط إذا احتجنا مكوناً شديد التعقيد في `admin.vpn.muqtaren.com` لا يغطيه Radix.
21. **[HeroUI](https://ui.heroui.com/)**, **[Park UI](https://park-ui.com/)**: تتكرر وظيفتها مع `shadcn/ui`؛ خلطها يضاعف CSS ويكسر وحدة `--mq-*`.
22. **[Ant Design](https://ant.design/)**, **[MUI](https://mui.com/)**, **[Chakra UI](https://chakra-ui.com/)**, **[Mantine](https://mantine.dev/)** (MIT): أُطر مؤسسية ثقيلة؛ لا تُدمج بجانب `shadcn/ui` لأن لوحة الإدارة أيضاً ستُبنى بـ `shadcn/ui` + `@tanstack/react-table` للحفاظ على وحدة التصميم والسرعة.
23. **[daisyUI](https://daisyui.com/)**, **[Flowbite](https://flowbite.com/)** (MIT للطبقة المجانية): موجهة أصلاً لمشاريع HTML/Blade؛ لا حاجة لها بعد ترحيل الواجهات إلى React/Next.js.
24. **[Watermelon UI](https://ui.watermelon.sh/)** (MIT): مخصصة لمكونات الموبايل/React Native وليست لموقع الويب.

---

## 5. تعديلات الـ Backend المطلوبة في `apps/api` (تحويله إلى Pure JSON API)

### أ) نقاط عامة للزوار (Public Read-Only API)
- `GET /api/public/packages`: يرجع الباقات النشطة (`id`, `name`, `description`, `traffic_quota_gb`, `duration_days`, `concurrent_connection_limit`, `price_egp`, ووسم الشبكة العام دون كشف أسرار Marzban الداخلية).
- `GET /api/public/releases`: يرجع أحدث إصدار نشط لكل منصة (`android`, `windows`, `ios_guide`) شاملة `version`, `download_url`, `mirror_url`, `sha256`, `file_size_bytes`, `release_notes`, `published_at`.

### ب) استكمال نقاط Admin JSON API الناقصة في `/api/admin/*`
توجد حالياً في `routes/api.php` مسارات `packages`, `recharges`, `sms-logs`, `ops/sms-bridge`, `ops/panel-sync`. لنقل لوحة الإدارة بالكامل إلى `admin.vpn.muqtaren.com` يلزم إضافة:
- `POST /api/admin/auth/login` و `POST /api/admin/auth/logout` (إصدار token بقدرة `['admin']` مع التحقق من `is_admin` + `throttle:admin-login`).
- `GET /api/admin/dashboard`: إحصائيات لوحة المؤشرات (التي كان يحسبها `DashboardWebController`).
- `GET /api/admin/accounts`: قائمة حسابات العملاء وأرصدتهم واشتراكاتهم (التي كان يقدمها `AccountWebController`).
- `apiResource /api/admin/releases`: CRUD كامل لإدارة `AppRelease` (migration + model + validation للروابط و `sha256`).

### ج) تحديثات OAuth وتنظيف `web.php`
- تحديث `GoogleAuthController` لدعم `redirect_uri` ضمن قائمة بيضاء صارمة (Allowlist) تشمل `https://vpn.muqtaren.com/auth/google/callback` فقط.
- بعد التحقق من جاهزية `admin.vpn.muqtaren.com` واجتياز جميع الاختبارات: إزالة `welcome.blade.php` ومسارات Blade Admin من `routes/web.php` ليبقى `vpn.api.muqtaren.com` pure API + `/up` فقط.

---

## 6. الخطة الأمنية (`$security-audit` + `$laravel-security`)

| التهديد | الضابط الأمني الإلزامي |
|---|---|
| **سرقة التوكن عبر XSS (`localStorage`)** | يستخدم `apps/web` نمط **Next.js BFF Route Handlers**: يُحفظ Sanctum token داخل `HttpOnly`, `Secure`, `SameSite=Lax` encrypted cookie. يتم فصل كوكي العملاء (`mq_customer_session` على `vpn.muqtaren.com`) عن كوكي المشرفين (`mq_admin_session` على `admin.vpn.muqtaren.com`) بالكامل. |
| **تعريض لوحة الإدارة على نفس أصل الموقع العام** | عزل لوحة الإدارة على `admin.vpn.muqtaren.com` مع التحقق في Next.js Middleware من الـ `Host` header + طبقة حماية **Cloudflare Zero Trust Access** أو IP allowlist قبل الوصول لصفحة تسجيل الدخول. |
| **هجمات CSRF و Open Redirect في OAuth** | التحقق الصارم من `Origin`/`Referer` في BFF، واستخدام `state` عشوائي + Allowlist للـ Redirect URIs في `GoogleAuthController`. |
| **تزوير ملفات التحميل (APK / EXE)** | عرض بصمة **SHA-256** لكل ملف تحميل على `/download` والتحقق منها عند الحفظ في Admin، وتفعيل `X-Content-Type-Options: nosniff` وروابط HTTPS فقط. |
| **إساءة استخدام Export Profile / Recharge / Admin API** | تفعيل Rate Limiting في Laravel (`throttle:export-profile`, `throttle:recharges`, `throttle:admin-login`)، والتحقق من قدرة التوكن `abilities:admin` في مسارات `/api/admin/*`، وعدم كشف أسرار Marzban أبداً. |
| **ثغرات XSS و CDN Supply Chain** | تطبيق **Content-Security-Policy (CSP)** صارم في `apps/web`، وتوريد الخطوط (`Tajawal`, `Inter`) والأيقونات والشعارات (`assets/brand/`) محلياً بدون أي `<script>` خارجي. |

---

## 7. المهارات والأدوات والمواقع المطلوبة للتنفيذ (`$find-skills` + `$ask-matt`)

### أ) مهارات مثبتة حالياً في المشروع (`.agents/skills/` أو عالمياً)
- **التخطيط والمجال:** `grill-with-docs`, `domain-modeling`, `to-spec`, `to-tickets`, `implement-spec`, `tdd`, `code-review`, `pr`.
- **العلامة والتصميم:** `muqtaren-brand`, `impeccable`, `frontend-design`, `webapp-testing` (عالمياً).
- **الأمان والخلفية:** `laravel-specialist`, `laravel-security`, `security-audit` (عالمياً), `diagnosing-bugs`, `poteto-mode`, `mo7i`.

### ب) مهارات إضافية يُنصح بتثبيتها عند بدء تنفيذ `apps/web` (موثقة من `skills.sh`)
- `npx skills add shadcn-ui/ui@shadcn` (438.7K installs — [skills.sh/shadcn-ui/ui/shadcn](https://skills.sh/shadcn-ui/ui/shadcn))
- `npx skills add wshobson/agents@nextjs-app-router-patterns` (35.2K installs — [skills.sh/wshobson/agents/nextjs-app-router-patterns](https://skills.sh/wshobson/agents/nextjs-app-router-patterns))
- `npx skills add wshobson/agents@tailwind-design-system` (76.8K installs — [skills.sh/wshobson/agents/tailwind-design-system](https://skills.sh/wshobson/agents/tailwind-design-system))
- `npx skills add currents-dev/playwright-best-practices-skill@playwright-best-practices` (114.5K installs — [skills.sh/currents-dev/playwright-best-practices-skill/playwright-best-practices](https://skills.sh/currents-dev/playwright-best-practices-skill/playwright-best-practices))
- `npx skills add cloudflare/skills@nextjs-on-cloudflare` (73.9K installs — [skills.sh/cloudflare/skills/nextjs-on-cloudflare](https://skills.sh/cloudflare/skills/nextjs-on-cloudflare))

### ج) الأدوات المجانية والخدمات التشغيلية
- **الاستضافة والـ DNS والحماية:** Cloudflare Free (DNS + SSL + WAF + Zero Trust Access لـ `admin.vpn.muqtaren.com` + Pages/Workers لـ `apps/web` أو VPS Node/PM2 عبر aaPanel Reverse Proxy) + Let's Encrypt.
- **الإصدارات والتخزين:** GitHub Releases (مجاني لاستضافة ملفات `.apk` و `.exe` مع CDN عالمي) + نسخة وصفية في App Host DB.
- **الاختبارات والتحقق:** `phpunit` / Laravel Pint + `tsc --noEmit` + ESLint + Playwright (E2E RTL + Light/Dark screenshots) + `impeccable detect` & `first-viewport`.

---

## 8. مراحل التنفيذ التدريجية (Tracer-Bullet Phases)

| المرحلة | النطاق | معيار الإنجاز (Evidence) |
|---|---|---|
| **W0 — Pure API & Releases Backend** | إضافة `GET /api/public/packages` و `GET /api/public/releases` + استكمال `/api/admin/{auth,dashboard,accounts,releases}` + ability guards + Google OAuth allowlist + اختبارات PHPUnit. | `php artisan test` + `pint --test` أخضر. |
| **W1 — `apps/web` Foundation & Brand** | تهيئة Next.js App Router + نسخ [`assets/brand/`](../assets/brand/) إلى `public/assets/brand/` + Tailwind + `--mq-*` CSS vars + Tajawal/Inter محلياً + Light/Dark + RTL + `shadcn/ui` + Lucide + BFF cookie auth + Host middleware (`vpn.muqtaren.com` vs `admin.vpn.muqtaren.com`). | `npm run build` + `tsc --noEmit` + اختبار BFF auth وعزل الـ Host. |
| **W2 — Landing, Packages & Download Center** | بناء `/`, `/packages`, `/download` باستخدام أنماط `21st.dev` / `Tailark` / `Magic UI` (بحد أقصى 3/صفحة) مربوطة بالبيانات الحية من `vpn.api.muqtaren.com`. | لقطات شاشة Desktop/Mobile (Light+Dark) + `impeccable detect`. |
| **W3 — Customer Web Portal (Store + Export Profile)** | بناء `/login`, `/register`, `/portal` (المحفظة، طلب الشحن، شراء باقة، طابور الباقات، عرض `Export Profile` مع QR code + نسخ). | اختبار تدفق الشحن/الشراء/استخراج VLESS عبر Playwright. |
| **W4 — Admin Console (`admin.vpn.muqtaren.com`) & Blade Cutover** | بناء صفحات الإدارة في `apps/web` (`dashboard`, `recharges`, `sms-logs`, `packages`, `releases`, `accounts`, `panel-sync`)، ثم إزالة واجهات Blade من `apps/api` ليصبح `vpn.api.muqtaren.com` pure API. | Playwright Admin E2E PASS + `php artisan test` PASS بعد حذف Blade. |
| **W5 — Guides, SEO & Security Hardening** | صفحات `/guides/*`، `sitemap.xml`، `robots.txt`، CSP، Rate limits، Cloudflare Zero Trust على `admin.vpn.muqtaren.com`، وفحص `$security-audit` كامل قبل الإطلاق. | تقرير فحص أمني نظيف + Lighthouse/Playwright E2E PASS. |

---

## 9. الخطوة التالية في تدفق العمل (`$ask-matt`)

1. تشغيل `/to-spec` لتحويل الخطة إلى Spec رسمي في `docs/specs/website-portal.md`.
2. تشغيل `/to-tickets` لتفكيك المراحل `W0`–`W5` إلى تذاكر تنفيذية مستقلة مع حواف الحظر (blocking edges).
3. تنفيذ كل تذكرة بـ `/implement` أو `/implement-spec` مع `tdd` و `impeccable` و `code-review`.
