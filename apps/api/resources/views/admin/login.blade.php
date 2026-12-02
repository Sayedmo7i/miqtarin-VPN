<!DOCTYPE html>
<html lang="ar" dir="rtl" data-theme="light">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="color-scheme" content="light dark">
    <title>دخول الإدارة — مُقْتَرِن VPN</title>
    <link rel="icon" href="/assets/brand/icon.svg" type="image/svg+xml">
    <link rel="stylesheet" href="{{ asset('css/admin.css') }}">
    <script>
        (function () {
            try {
                var stored = localStorage.getItem('mq-admin-theme');
                var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                document.documentElement.setAttribute('data-theme', stored || (prefersDark ? 'dark' : 'light'));
            } catch (e) {}
        })();
    </script>
</head>
<body>
<main class="login-page">
    <div class="login-card">
        <div class="brand">
            <img src="{{ asset('assets/brand/icon.svg') }}" alt="مُقْتَرِن" width="56" height="56">
            <h1>مُقْتَرِن VPN</h1>
            <p class="muted" style="margin:0">لوحة تشغيل App Host — مصر</p>
        </div>

        @if ($errors->any())
            <div class="flash flash-error">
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
                <input id="username" type="text" name="username" value="{{ old('username') }}" required autocomplete="username" autofocus>
            </div>
            <div class="field">
                <label for="password">كلمة المرور</label>
                <input id="password" type="password" name="password" required autocomplete="current-password">
            </div>
            <div class="field checkbox-row">
                <input id="remember" type="checkbox" name="remember" value="1">
                <label for="remember" style="margin:0">تذكرني على هذا الجهاز</label>
            </div>
            <button type="submit" class="btn btn-primary" style="width:100%">دخول لوحة الإدارة</button>
        </form>
    </div>
</main>
</body>
</html>
