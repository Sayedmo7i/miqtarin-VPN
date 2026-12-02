<!DOCTYPE html>
<html lang="ar" dir="rtl" data-theme="light">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light dark">
    <title>مُقْتَرِن VPN — منصة التشغيل والربط</title>
    <link rel="icon" href="{{ asset('assets/brand/icon.svg') }}" type="image/svg+xml">
    <link rel="stylesheet" href="{{ asset('css/welcome.css') }}">
    <link rel="stylesheet" href="{{ asset('css/smooth-cursor.css') }}">
    <script src="{{ asset('js/admin-theme.js') }}"></script>
</head>
<body>
<div class="portal-shell">
    <header class="portal-nav">
        <a class="portal-brand" href="{{ url('/') }}">
            <span class="portal-brand-mark">
                <img src="{{ asset('assets/brand/icon-white.svg') }}" alt="" width="24" height="24">
            </span>
            <span class="portal-brand-text">
                <strong>مُقْتَرِن</strong>
                <span>MUQTAREN VPN — App Host</span>
            </span>
        </a>

        <div class="portal-nav-actions">
            <button type="button" class="btn btn-secondary" data-theme-toggle aria-label="تبديل المظهر">
                <x-admin.icon name="moon" size="18" />
                <span data-theme-label>الوضع الداكن</span>
            </button>
            <a class="btn btn-primary" href="{{ route('admin.dashboard') }}">
                <x-admin.icon name="layout-dashboard" size="18" />
                <span>لوحة الإدارة</span>
            </a>
        </div>
    </header>

    <main class="portal-main">
        <section class="hero-card" aria-labelledby="portal-hero-title">
            <div class="hero-copy">
                <span class="hero-badge">
                    <span class="status-dot" aria-hidden="true"></span>
                    <span>App Host — بوابة التشغيل المركزية</span>
                </span>
                <h1 id="portal-hero-title">نظام تشغيل مُقْتَرِن VPN لخدمة العملاء وإدارة الشبكة</h1>
                <p>
                    خادم التطبيق المركزي لإدارة الحسابات، محافظ الدفع بالجنيه المصري، مطابقة رسائل
                    SMS التلقائية، تسلسل الباقات، ومزامنة الصلاحيات مع عقد البنية التحتية.
                </p>
                <div class="hero-actions">
                    <a class="btn btn-primary" href="{{ route('admin.dashboard') }}">
                        <x-admin.icon name="shield-check" size="18" />
                        <span>الدخول إلى لوحة الإدارة</span>
                    </a>
                    <a class="btn btn-secondary" href="{{ url('/api/health') }}">
                        <x-admin.icon name="activity" size="18" />
                        <span>فحص جاهزية الخادم (JSON)</span>
                    </a>
                </div>
            </div>

            <aside class="hero-spec-panel" aria-label="ملخص البنية">
                <div class="spec-header">
                    <span class="spec-title">بنية التشغيل المعتمدة</span>
                    <span class="spec-tag">VLESS · sing-box</span>
                </div>
                <dl class="spec-list">
                    <div class="spec-row">
                        <dt>منصات التطبيق</dt>
                        <dd>Android · Windows</dd>
                    </div>
                    <div class="spec-row">
                        <dt>وسائل شحن المحفظة</dt>
                        <dd>Vodafone Cash · InstaPay</dd>
                    </div>
                    <div class="spec-row">
                        <dt>محرك التوجيه والنفق</dt>
                        <dd>flutter_sing_box</dd>
                    </div>
                    <div class="spec-row">
                        <dt>نقطة فحص الصحة</dt>
                        <dd>/api/health</dd>
                    </div>
                </dl>
            </aside>
        </section>

        <section class="pillars-grid" aria-label="مكونات المنظومة">
            <article class="pillar-card">
                <span class="pillar-icon">
                    <x-admin.icon name="wallet" size="20" />
                </span>
                <h2>محفظة ومطابقة SMS</h2>
                <p>استقبال طلبات الشحن ومطابقتها تلقائيًا عبر جسر الرسائل القصيرة أو المراجعة اليدوية الفورية.</p>
            </article>

            <article class="pillar-card">
                <span class="pillar-icon">
                    <x-admin.icon name="package" size="20" />
                </span>
                <h2>باقات وصف انتظار ذكي</h2>
                <p>تفعيل باقة نشطة واحدة في كل وقت مع وضع الباقات الإضافية في طابور انتظار تلقائي.</p>
            </article>

            <article class="pillar-card">
                <span class="pillar-icon">
                    <x-admin.icon name="refresh-cw" size="20" />
                </span>
                <h2>مزامنة Marzban المعزولة</h2>
                <p>App Host هو مصدر الحقيقة الوحيد للفوترة، مع مراقبة واضحة لحالة المزامنة وأخطاء اللوحة.</p>
            </article>
        </section>
    </main>

    <footer class="portal-footer">
        <span>مُقْتَرِن للحلول الرقمية — خدمة VPN عربية موثوقة</span>
        <div class="portal-footer-links">
            <a href="{{ route('admin.login') }}">دخول المشرفين</a>
            <a href="{{ url('/api/health') }}">/api/health</a>
            <a href="{{ url('/up') }}">/up</a>
        </div>
    </footer>
</div>

<script src="{{ asset('js/admin.js') }}" defer></script>
<script src="{{ asset('js/smooth-cursor.js') }}" defer></script>
</body>
</html>
