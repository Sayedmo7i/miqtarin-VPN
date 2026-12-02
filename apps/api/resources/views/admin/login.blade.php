<!DOCTYPE html>
<html lang="ar" dir="rtl" data-theme="light">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light dark">
    <title>دخول الإدارة — مُقْتَرِن VPN</title>
    <link rel="icon" href="/assets/brand/icon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="{{ asset('css/admin.css') }}">
    <link rel="stylesheet" href="{{ asset('css/smooth-cursor.css') }}">
    <script src="{{ asset('js/admin-theme.js') }}"></script>
</head>
<body>
<main class="login-shell">
    <aside class="login-brand-panel" aria-hidden="true">
        <div class="login-brand-header">
            <img src="{{ asset('assets/brand/icon-white.svg') }}" alt="" width="44" height="44">
            <div>
                <div class="login-brand-name">مُقْتَرِن VPN</div>
                <div class="muted">App Host — لوحة عمليات مصر</div>
            </div>
        </div>

        <div class="login-brand-copy">
            <h2>وحدة تشغيل الشحن والباقات والصلاحيات</h2>
            <p>إدارة مركزية لطلبات شحن المحافظ، مطابقة رسائل الدفع القصيرة، كتالوج الباقات، ومراقبة حالة مزامنة عقد Marzban.</p>

            <ul class="login-pillars">
                <li>
                    <x-admin.icon name="shield-check" size="18" />
                    <span>جلسات إدارة محمية بسياسات أمان صارمة ومعدلات محاولات محددة</span>
                </li>
                <li>
                    <x-admin.icon name="wallet" size="18" />
                    <span>مراجعة واعتماد يدوي فوري لطلبات الشحن المعلقة</span>
                </li>
                <li>
                    <x-admin.icon name="refresh-cw" size="18" />
                    <span>متابعة حالة المزامنة مع البنية التحتية في الوقت الفعلي</span>
                </li>
            </ul>
        </div>

        <div class="login-brand-footer">
            <x-admin.icon name="shield-check" size="16" />
            <span>منفذ محمي للمشرفين المخولين فقط</span>
        </div>
    </aside>

    <section class="login-form-panel">
        <div class="login-topbar">
            <a href="{{ url('/') }}" class="btn btn-secondary btn-sm">
                <x-admin.icon name="external-link" size="16" />
                <span>بوابة الخدمة</span>
            </a>
            <button type="button" class="btn btn-secondary btn-sm" data-theme-toggle aria-label="تبديل المظهر">
                <x-admin.icon name="sun" size="16" />
                <span data-theme-label>الوضع الداكن</span>
            </button>
        </div>

        <div class="login-card-wrap">
            <div class="login-card">
                <div class="login-card-head">
                    <img class="login-mobile-mark" src="{{ asset('assets/brand/icon.svg') }}" alt="مُقْتَرِن" width="40" height="40">
                    <div>
                        <h1>دخول لوحة الإدارة</h1>
                        <p>مُقْتَرِن VPN — وحدة تشغيل App Host</p>
                    </div>
                </div>

                @if ($errors->any())
                    <div class="flash flash-error" role="alert">
                        <x-admin.icon name="alert-triangle" size="18" />
                        <ul class="error-list">
                            @foreach ($errors->all() as $error)
                                <li>{{ $error }}</li>
                            @endforeach
                        </ul>
                    </div>
                @endif

                <form method="post" action="{{ route('admin.login.submit') }}">
                    @csrf
                    <div class="field">
                        <label for="username">اسم المستخدم</label>
                        <input
                            id="username"
                            type="text"
                            name="username"
                            value="{{ old('username') }}"
                            required
                            autocomplete="username"
                            autofocus
                        >
                    </div>

                    <div class="field">
                        <label for="password">كلمة المرور</label>
                        <div class="password-field">
                            <input
                                id="password"
                                type="password"
                                name="password"
                                required
                                autocomplete="current-password"
                            >
                            <button
                                type="button"
                                class="password-toggle"
                                data-password-toggle="password"
                                aria-label="إظهار كلمة المرور"
                                aria-pressed="false"
                            >
                                <span data-icon-show><x-admin.icon name="eye" size="18" /></span>
                                <span data-icon-hide hidden><x-admin.icon name="eye-off" size="18" /></span>
                            </button>
                        </div>
                    </div>

                    <div class="field checkbox-row">
                        <input id="remember" type="checkbox" name="remember" value="1" @checked(old('remember'))>
                        <label for="remember">تذكرني على هذا الجهاز</label>
                    </div>

                    <button type="submit" class="btn btn-primary btn-full">دخول لوحة الإدارة</button>
                </form>
            </div>
        </div>

        <div class="login-foot-note">مُقْتَرِن للحلول الرقمية</div>
    </section>
</main>
<script src="{{ asset('js/admin.js') }}" defer></script>
<script src="{{ asset('js/smooth-cursor.js') }}" defer></script>
</body>
</html>
