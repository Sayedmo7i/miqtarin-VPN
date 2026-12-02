<!DOCTYPE html>
<html lang="ar" dir="rtl" data-theme="light">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light dark">
    <title>@yield('title', 'لوحة الإدارة') — مُقْتَرِن VPN</title>
    <link rel="icon" href="/assets/brand/icon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="{{ asset('css/admin.css') }}">
    <link rel="stylesheet" href="{{ asset('css/smooth-cursor.css') }}">
    <script src="{{ asset('js/admin-theme.js') }}"></script>
</head>
<body>
@php
    $nav = [
        ['route' => 'admin.dashboard', 'label' => 'لوحة التحكم', 'match' => 'admin.dashboard', 'icon' => 'layout-dashboard'],
        ['route' => 'admin.recharges.index', 'label' => 'طلبات الشحن', 'match' => 'admin.recharges.*', 'icon' => 'wallet'],
        ['route' => 'admin.sms-logs.index', 'label' => 'سجل SMS', 'match' => 'admin.sms-logs.*', 'icon' => 'message-square-text'],
        ['route' => 'admin.packages.index', 'label' => 'الباقات والملفات', 'match' => 'admin.packages.*', 'icon' => 'package'],
        ['route' => 'admin.accounts.index', 'label' => 'الحسابات والصلاحيات', 'match' => 'admin.accounts.*', 'icon' => 'users'],
        ['route' => 'admin.panel-sync.index', 'label' => 'مزامنة Marzban', 'match' => 'admin.panel-sync.*', 'icon' => 'refresh-cw'],
    ];
@endphp

<div class="mobile-topbar">
    <div class="mobile-topbar-brand">
        <img src="{{ asset('assets/brand/icon-white.svg') }}" alt="" width="28" height="28">
        <span>مُقْتَرِن VPN</span>
    </div>
    <div class="mobile-topbar-actions">
        <button type="button" class="mobile-icon-btn" data-theme-toggle aria-label="تبديل المظهر">
            <x-admin.icon name="sun" size="18" />
        </button>
        <button
            type="button"
            class="mobile-icon-btn"
            data-sidebar-open
            aria-controls="admin-sidebar"
            aria-expanded="false"
            aria-label="فتح قائمة التنقل"
        >
            <x-admin.icon name="menu" size="20" />
        </button>
    </div>
</div>

<div class="sidebar-backdrop" data-sidebar-backdrop hidden></div>

<div class="admin-shell" data-admin-shell>
    <aside id="admin-sidebar" class="admin-nav">
        <div class="admin-brand-row">
            <a class="admin-brand" href="{{ route('admin.dashboard') }}">
                <span class="admin-brand-mark">
                    <img src="{{ asset('assets/brand/icon-white.svg') }}" alt="" width="26" height="26">
                </span>
                <span class="admin-brand-text">
                    <strong>مُقْتَرِن</strong>
                    <span>VPN — إدارة التشغيل</span>
                </span>
            </a>
            <button type="button" class="sidebar-close-btn" data-sidebar-close aria-label="إغلاق القائمة">
                <x-admin.icon name="x" size="18" />
            </button>
        </div>

        <div>
            <div class="nav-section-label">وحدات الإدارة</div>
            <nav aria-label="قائمة الإدارة">
                @foreach ($nav as $item)
                    <a
                        href="{{ route($item['route']) }}"
                        class="nav-link {{ request()->routeIs($item['match']) ? 'is-active' : '' }}"
                    >
                        <x-admin.icon :name="$item['icon']" size="18" />
                        <span>{{ $item['label'] }}</span>
                    </a>
                @endforeach
            </nav>
        </div>

        <div class="admin-nav-footer">
            <div class="nav-operator">
                <span class="nav-operator-name">{{ auth()->user()?->username }}</span>
                <span class="nav-operator-role">مشرف</span>
            </div>

            <a href="{{ url('/') }}" class="btn nav-footer-btn">
                <x-admin.icon name="external-link" size="18" />
                <span>بوابة الخدمة</span>
            </a>

            <button type="button" class="btn nav-footer-btn" data-theme-toggle aria-label="تبديل الوضع الداكن">
                <x-admin.icon name="moon" size="18" />
                <span data-theme-label>الوضع الداكن</span>
            </button>

            <form method="post" action="{{ route('admin.logout') }}">
                @csrf
                <button type="submit" class="btn nav-footer-btn">
                    <x-admin.icon name="log-out" size="18" />
                    <span>تسجيل الخروج</span>
                </button>
            </form>
        </div>
    </aside>

    <div class="admin-content-wrap">
        <div class="admin-topbar">
            <div class="topbar-breadcrumb">
                <a href="{{ route('admin.dashboard') }}">مُقْتَرِن</a>
                <span aria-hidden="true">/</span>
                <strong>@yield('heading', 'لوحة الإدارة')</strong>
            </div>
            <div class="topbar-actions">
                <span class="env-pill">
                    <span class="env-dot" aria-hidden="true"></span>
                    <span>App Host · القاهرة</span>
                </span>
                <button type="button" class="btn btn-secondary btn-sm" data-theme-toggle aria-label="تبديل المظهر">
                    <x-admin.icon name="sun" size="16" />
                    <span data-theme-label>الوضع الداكن</span>
                </button>
            </div>
        </div>

        <main class="admin-main">
            <header class="admin-header">
                <div class="admin-header-copy">
                    <h1>@yield('heading', 'لوحة الإدارة')</h1>
                    @hasSection('subtitle')
                        <p class="admin-subtitle">@yield('subtitle')</p>
                    @endif
                </div>
                @hasSection('actions')
                    <div class="admin-header-actions">
                        @yield('actions')
                    </div>
                @endif
            </header>

            @if (session('success'))
                <div class="flash flash-success" role="status">
                    <x-admin.icon name="check" size="18" />
                    <span>{{ session('success') }}</span>
                </div>
            @endif
            @if (session('error'))
                <div class="flash flash-error" role="alert">
                    <x-admin.icon name="alert-triangle" size="18" />
                    <span>{{ session('error') }}</span>
                </div>
            @endif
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

            @yield('content')
        </main>
    </div>
</div>

<dialog id="confirm-dialog" class="mq-dialog" aria-labelledby="confirm-dialog-title">
    <h2 id="confirm-dialog-title" class="mq-dialog-title">تأكيد الإجراء</h2>
    <p id="confirm-dialog-message" class="mq-dialog-message">هل تريد المتابعة؟</p>
    <div class="mq-dialog-actions">
        <button type="button" id="confirm-dialog-cancel" class="btn btn-secondary">إلغاء</button>
        <button type="button" id="confirm-dialog-accept" class="btn btn-danger">تأكيد الحذف</button>
    </div>
</dialog>

<div id="mq-toast" class="mq-toast" role="status" aria-live="polite" hidden></div>

<script src="{{ asset('js/admin.js') }}" defer></script>
<script src="{{ asset('js/smooth-cursor.js') }}" defer></script>
</body>
</html>
