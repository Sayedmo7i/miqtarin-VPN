<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>@yield('title', 'لوحة الإدارة — مقتربن')</title>
    <style>
        body { font-family: system-ui, "Segoe UI", Tahoma, sans-serif; margin: 0; background: #0f1419; color: #e7e9ea; line-height: 1.6; }
        header { background: #1a2332; padding: 1rem 1.5rem; border-bottom: 1px solid #2f3b4a; }
        header h1 { margin: 0; font-size: 1.25rem; font-weight: 600; }
        nav { margin-top: 0.75rem; display: flex; gap: 1rem; flex-wrap: wrap; }
        nav a { color: #7dd3fc; text-decoration: none; }
        nav a:hover { text-decoration: underline; }
        main { padding: 1.5rem; max-width: 1100px; margin: 0 auto; }
        table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
        th, td { border: 1px solid #2f3b4a; padding: 0.5rem 0.75rem; text-align: right; }
        th { background: #1a2332; }
        .flash { padding: 0.75rem 1rem; border-radius: 6px; margin-bottom: 1rem; }
        .flash-success { background: #14532d; color: #bbf7d0; }
        .flash-error { background: #7f1d1d; color: #fecaca; }
        .actions form { display: inline-flex; gap: 0.5rem; align-items: center; flex-wrap: wrap; }
        input[type="text"] { padding: 0.35rem 0.5rem; border-radius: 4px; border: 1px solid #2f3b4a; background: #0f1419; color: #e7e9ea; min-width: 12rem; }
        button { cursor: pointer; padding: 0.35rem 0.75rem; border-radius: 4px; border: none; font-size: 0.85rem; }
        .btn-approve { background: #15803d; color: #fff; }
        .btn-reject { background: #b91c1c; color: #fff; }
        .muted { color: #94a3b8; font-size: 0.85rem; }
        .content-cell { max-width: 280px; word-break: break-word; }
    </style>
</head>
<body>
    <header>
        <h1>مقتربن VPN — إدارة الشحن والرسائل</h1>
        <nav>
            <a href="{{ route('admin.recharges.index') }}">طلبات الشحن المعلقة</a>
            <a href="{{ route('admin.sms-logs.index') }}">سجل الرسائل القصيرة</a>
        </nav>
    </header>
    <main>
        @if (session('success'))
            <div class="flash flash-success">{{ session('success') }}</div>
        @endif
        @if (session('error'))
            <div class="flash flash-error">{{ session('error') }}</div>
        @endif
        @yield('content')
    </main>
</body>
</html>