@extends('admin.layout')

@section('title', $mode === 'create' ? 'باقة جديدة' : 'تعديل باقة')
@section('heading', $mode === 'create' ? 'باقة جديدة' : 'تعديل: '.$package->name)
@section('subtitle', 'يشمل connection profile المستخدم في التصدير')

@section('actions')
    <a class="btn btn-secondary" href="{{ route('admin.packages.index') }}">
        <x-admin.icon name="arrow-right" size="18" />
        <span>رجوع</span>
    </a>
@endsection

@section('content')
    <form
        method="post"
        action="{{ $mode === 'create' ? route('admin.packages.store') : route('admin.packages.update', $package) }}"
    >
        @csrf
        @if ($mode === 'edit')
            @method('PUT')
        @endif

        <div class="panel">
            <div class="panel-header">
                <div class="panel-title-group">
                    <h2 class="panel-title">بيانات الباقة</h2>
                    <p class="panel-caption">التسعير، الحصة الشهرية، المدة، وحالة الظهور في المتجر</p>
                </div>
                @if ($mode === 'edit')
                    <span class="badge badge-neutral num">#{{ $package->id }}</span>
                @endif
            </div>

            <div class="field-grid">
                <div class="field">
                    <label for="name">الاسم</label>
                    <input id="name" type="text" name="name" value="{{ old('name', $package->name) }}" required maxlength="255">
                </div>
                <div class="field">
                    <label for="price_egp">السعر (ج.م)</label>
                    <input id="price_egp" type="number" name="price_egp" value="{{ old('price_egp', $package->price_egp) }}" required min="0">
                </div>
                <div class="field">
                    <label for="traffic_quota_gb">حصة الترافيك (غ)</label>
                    <input id="traffic_quota_gb" type="number" name="traffic_quota_gb" value="{{ old('traffic_quota_gb', $package->traffic_quota_gb) }}" required min="1">
                </div>
                <div class="field">
                    <label for="duration_days">المدة (أيام)</label>
                    <input id="duration_days" type="number" name="duration_days" value="{{ old('duration_days', $package->duration_days) }}" required min="1">
                </div>
                <div class="field">
                    <label for="concurrent_connection_limit">حد الاتصالات المتزامنة</label>
                    <input id="concurrent_connection_limit" type="number" name="concurrent_connection_limit" value="{{ old('concurrent_connection_limit', $package->concurrent_connection_limit) }}" required min="1" max="100">
                </div>
                <div class="field checkbox-row">
                    <input id="is_active" type="checkbox" name="is_active" value="1" @checked(old('is_active', $package->is_active))>
                    <label for="is_active">باقة نشطة في الكتالوج</label>
                </div>
            </div>

            <div class="field">
                <label for="description">الوصف</label>
                <textarea id="description" name="description" maxlength="2000">{{ old('description', $package->description) }}</textarea>
            </div>
        </div>

        <div class="panel">
            <div class="panel-header">
                <div class="panel-title-group">
                    <h2 class="panel-title">ملف الاتصال (connection profile)</h2>
                    <p class="panel-caption">إعدادات التصدير المستخدمة عند توليد رابط VLESS للعميل</p>
                </div>
                <span class="badge badge-success mono">sing-box / VLESS</span>
            </div>

            <div class="field-grid">
                <div class="field">
                    <label for="profile_type">النوع</label>
                    <select id="profile_type" name="profile_type" required>
                        <option value="vless" @selected(old('profile_type', $package->profile_type) === 'vless')>vless</option>
                    </select>
                </div>
                <div class="field">
                    <label for="profile_host">المضيف</label>
                    <input id="profile_host" type="text" name="profile_host" value="{{ old('profile_host', $package->profile_host) }}" required maxlength="255">
                </div>
                <div class="field">
                    <label for="profile_port">المنفذ</label>
                    <input id="profile_port" type="number" name="profile_port" value="{{ old('profile_port', $package->profile_port) }}" required min="1" max="65535">
                </div>
                <div class="field">
                    <label for="profile_security">الأمان</label>
                    <select id="profile_security" name="profile_security" required>
                        @foreach (['reality', 'tls', 'none'] as $sec)
                            <option value="{{ $sec }}" @selected(old('profile_security', $package->profile_security) === $sec)>{{ $sec }}</option>
                        @endforeach
                    </select>
                </div>
                <div class="field">
                    <label for="profile_sni">SNI</label>
                    <input id="profile_sni" type="text" name="profile_sni" value="{{ old('profile_sni', $package->profile_sni) }}" maxlength="255">
                </div>
                <div class="field">
                    <label for="profile_alpn">ALPN</label>
                    <input id="profile_alpn" type="text" name="profile_alpn" value="{{ old('profile_alpn', $package->profile_alpn) }}" maxlength="255">
                </div>
                <div class="field">
                    <label for="profile_fingerprint">Fingerprint</label>
                    <input id="profile_fingerprint" type="text" name="profile_fingerprint" value="{{ old('profile_fingerprint', $package->profile_fingerprint) }}" maxlength="64">
                </div>
                <div class="field">
                    <label for="profile_network">الشبكة</label>
                    <select id="profile_network" name="profile_network">
                        <option value="">—</option>
                        @foreach (['tcp', 'ws', 'grpc'] as $net)
                            <option value="{{ $net }}" @selected(old('profile_network', $package->profile_network) === $net)>{{ $net }}</option>
                        @endforeach
                    </select>
                </div>
                <div class="field checkbox-row">
                    <input id="profile_allow_insecure" type="checkbox" name="profile_allow_insecure" value="1" @checked(old('profile_allow_insecure', $package->profile_allow_insecure))>
                    <label for="profile_allow_insecure">allow insecure</label>
                </div>
            </div>

            <div class="section-divider toolbar-actions">
                <button type="submit" class="btn btn-primary">
                    <x-admin.icon name="check" size="18" />
                    <span>{{ $mode === 'create' ? 'إنشاء الباقة' : 'حفظ التعديلات' }}</span>
                </button>
                <a class="btn btn-secondary" href="{{ route('admin.packages.index') }}">إلغاء</a>
            </div>
        </div>
    </form>
@endsection
