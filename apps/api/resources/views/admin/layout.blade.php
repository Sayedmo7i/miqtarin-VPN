<!DOCTYPE html>
<html lang="ar" dir="rtl" data-theme="light">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light dark">
    <title>@yield('title', 'لوحة الإدارة') — مُقْتَرِن VPN</title>
    <link rel="icon" href="/assets/brand/icon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="{{ asset('css/admin.css') }}">
    <script>
        (function () {
            try {
                var stored = localStorage.getItem('mq-admin-theme');
                var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                var theme = stored || (prefersDark ? 'dark' : 'light');
                document.documentElement.setAttribute('data-theme', theme);
            } catch (e) {}
        })();
    </script>
</head>
<body>
@php
    $nav = [
        ['route' => 'admin.dashboard', 'label' => 'لوحة التحكم', 'match' => 'admin.dashboard'],
        ['route' => 'admin.recharges.index', 'label' => 'طلبات الشحن', 'match' => 'admin.recharges.*'],
        ['route' => 'admin.sms-logs.index', 'label' => 'سجل SMS', 'match' => 'admin.sms-logs.*'],
        ['route' => 'admin.packages.index', 'label' => 'الباقات والملفات', 'match' => 'admin.packages.*'],
        ['route' => 'admin.accounts.index', 'label' => 'الحسابات والصلاحيات', 'match' => 'admin.accounts.*'],
        ['route' => 'admin.panel-sync.index', 'label' => 'مزامنة Marzban', 'match' => 'admin.panel-sync.*'],
    ];
@endphp
<div class="admin-shell">
    <aside class="admin-nav">
        <div class="admin-brand">
            <img src="{{ asset('assets/brand/icon-white.svg') }}" alt="" width="40" height="40" onerror="this.src='{{ asset('assets/brand/icon.svg') }}'">
            <div class="admin-brand-text">
                <strong>مُقْتَرِن</strong>
                <span>VPN — إدارة التشغيل</span>
            </div>
        </div>
        <nav aria-label="قائمة الإدارة">
            @foreach ($nav as $item)
                <a href="{{ route($item['route']) }}"
                   class="{{ request()->routeIs($item['match']) ? 'is-active' : '' }}">
                    {{ $item['label'] }}
                </a>
            @endforeach
        </nav>
        <div class="admin-nav-footer">
            <button type="button" class="btn btn-ghost" id="theme-toggle" aria-label="تبديل الوضع الداكن">
                الوضع الداكن / الفاتح
            </button>
            <form method="post" action="{{ route('admin.logout') }}">
                @csrf
                <button type="submit" class="btn btn-ghost" style="width:100%">تسجيل الخروج</button>
            </form>
            <p class="muted" style="margin:0;color:inherit;opacity:.75">
                {{ auth()->user()?->username }}
            </p>
        </div>
    </aside>
    <div class="admin-main">
        <header class="admin-header">
            <div>
                <h1>@yield('heading', 'لوحة الإدارة')</h1>
                @hasSection('subtitle')
                    <p class="muted" style="margin:8px 0 0">@yield('subtitle')</p>
                @endif
            </div>
            @yield('actions')
        </header>

        @if (session('success'))
            <div class="flash flash-success">{{ session('success') }}</div>
        @endif
        @if (session('error'))
            <div class="flash flash-error">{{ session('error') }}</div>
        @endif
        @if ($errors->any())
            <div class="flash flash-error">
                <ul class="error-list">
                    @foreach ($errors->all() as $error)
                        <li>{{ $error }}</li>
                    @endforeach
                </ul>
            </div>
        @endif

        @yield('content')
    </div>
</div>
<script>
    (function () {
        var btn = document.getElementById('theme-toggle');
        if (!btn) return;
        btn.addEventListener('click', function () {
            var current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
            var next = current === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            try { localStorage.setItem('mq-admin-theme', next); } catch (e) {}
        });
    })();
</script>
</body>
</html>
