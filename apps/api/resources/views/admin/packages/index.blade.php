@extends('admin.layout')

@section('title', 'الباقات')
@section('heading', 'الباقات وملفات الاتصال')
@section('subtitle', 'إدارة الباقات وخصائص connection profile المستخدمة في التصدير')

@section('actions')
    <a class="btn btn-primary" href="{{ route('admin.packages.create') }}">
        <x-admin.icon name="plus" size="18" />
        <span>باقة جديدة</span>
    </a>
@endsection

@section('content')
    <div class="panel">
        @if ($packages->isEmpty())
            <div class="empty-state">
                <x-admin.icon name="package" size="24" />
                <p>لا توجد باقات بعد. أنشئ أول باقة للبدء.</p>
                <a class="btn btn-primary btn-sm" href="{{ route('admin.packages.create') }}">
                    <x-admin.icon name="plus" size="16" />
                    <span>إنشاء باقة</span>
                </a>
            </div>
        @else
            <div class="filter-bar">
                <div class="filter-tabs" role="tablist" aria-label="تصفية حالة الباقات" data-filter-group="packages-table">
                    <button type="button" class="mq-filter-tab is-active" role="tab" aria-selected="true" data-filter="all">
                        الكل ({{ $packages->count() }})
                    </button>
                    <button type="button" class="mq-filter-tab" role="tab" aria-selected="false" data-filter="active">
                        نشطة ({{ $packages->where('is_active', true)->count() }})
                    </button>
                    <button type="button" class="mq-filter-tab" role="tab" aria-selected="false" data-filter="inactive">
                        متوقفة ({{ $packages->where('is_active', false)->count() }})
                    </button>
                </div>

                <div class="search-input-wrap">
                    <span class="search-input-icon"><x-admin.icon name="search" size="16" /></span>
                    <input
                        type="search"
                        placeholder="تصفية بالاسم أو المضيف أو البروتوكول..."
                        data-table-search="packages-table"
                        aria-label="تصفية الباقات"
                    >
                </div>
            </div>

            <div class="table-wrap">
                <table id="packages-table" class="responsive-table">
                    <thead>
                    <tr>
                        <th>الاسم</th>
                        <th>السعر</th>
                        <th>الحصة / المدة</th>
                        <th>ملف الاتصال</th>
                        <th>الحالة</th>
                        <th>إجراءات</th>
                    </tr>
                    </thead>
                    <tbody>
                    @foreach ($packages as $package)
                        <tr data-filter-value="{{ $package->is_active ? 'active' : 'inactive' }}">
                            <td data-label="الاسم">
                                <strong>{{ $package->name }}</strong>
                                <div class="muted num">#{{ $package->id }}</div>
                            </td>
                            <td class="num" data-label="السعر"><strong>{{ $package->price_egp }} ج.م</strong></td>
                            <td class="num" data-label="الحصة / المدة">
                                {{ $package->traffic_quota_gb }} غ · {{ $package->duration_days }} يوم · {{ $package->concurrent_connection_limit }} اتصال
                            </td>
                            <td class="content-cell" data-label="ملف الاتصال">
                                <span class="mono-copy-group">
                                    <span class="mono">{{ $package->profile_type }} · {{ $package->profile_host }}:{{ $package->profile_port }}</span>
                                    <button
                                        type="button"
                                        class="mq-copy-btn"
                                        data-copy="{{ $package->profile_host }}:{{ $package->profile_port }}"
                                        aria-label="نسخ عنوان الخادم"
                                    >
                                        <x-admin.icon name="copy" size="14" />
                                    </button>
                                </span>
                                <div class="muted mono">{{ $package->profile_security }} / {{ $package->profile_network ?? '—' }}</div>
                            </td>
                            <td data-label="الحالة">
                                @if ($package->is_active)
                                    <span class="badge badge-success">نشطة</span>
                                @else
                                    <span class="badge badge-neutral">متوقفة</span>
                                @endif
                            </td>
                            <td class="actions actions-cell" data-label="إجراءات">
                                <a class="btn btn-secondary btn-sm" href="{{ route('admin.packages.edit', $package) }}">
                                    <x-admin.icon name="pencil" size="16" />
                                    <span>تعديل</span>
                                </a>
                                <form
                                    method="post"
                                    action="{{ route('admin.packages.destroy', $package) }}"
                                    data-confirm="هل أنت متأكد من حذف الباقة «{{ $package->name }}»؟"
                                >
                                    @csrf
                                    @method('DELETE')
                                    <button type="submit" class="btn btn-danger btn-sm">
                                        <x-admin.icon name="trash-2" size="16" />
                                        <span>حذف</span>
                                    </button>
                                </form>
                            </td>
                        </tr>
                    @endforeach
                    </tbody>
                </table>
            </div>

            <div class="empty-state" data-filter-empty="packages-table" hidden>
                <x-admin.icon name="search" size="22" />
                <p>لا توجد باقات مطابقة لمعايير التصفية.</p>
            </div>
        @endif
    </div>
@endsection
