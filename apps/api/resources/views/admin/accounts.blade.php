@extends('admin.layout')

@section('title', 'الحسابات')
@section('heading', 'الحسابات والصلاحيات')
@section('subtitle', 'عرض المحفظة، الاشتراكات النشطة، وحالة مزامنة اللوحة')

@section('content')
    <form class="toolbar panel" method="get" action="{{ route('admin.accounts.index') }}">
        <div class="field field-inline">
            <label for="q">بحث في الحسابات</label>
            <div class="search-input-wrap">
                <span class="search-input-icon"><x-admin.icon name="search" size="16" /></span>
                <input
                    id="q"
                    type="search"
                    name="q"
                    value="{{ $search }}"
                    placeholder="اسم مستخدم، بريد إلكتروني، هاتف، أو Marzban"
                >
            </div>
        </div>
        <div class="toolbar-actions">
            <button type="submit" class="btn btn-primary">
                <x-admin.icon name="search" size="18" />
                <span>بحث</span>
            </button>
            @if ($search !== '')
                <a class="btn btn-secondary" href="{{ route('admin.accounts.index') }}">مسح الفلتر</a>
            @endif
        </div>
    </form>

    <div class="panel">
        <div class="panel-header">
            <div class="panel-title-group">
                <h2 class="panel-title">دليل الحسابات</h2>
                <p class="panel-caption">يظهر {{ $accounts->count() }} حساب في هذه الصفحة من أصل {{ $accounts->total() }}</p>
            </div>
            @if ($search !== '')
                <span class="badge badge-neutral">نتائج: {{ $search }}</span>
            @endif
        </div>

        @if ($accounts->isEmpty())
            <div class="empty-state">
                <x-admin.icon name="users" size="24" />
                <p>لا توجد حسابات مطابقة لمعايير البحث.</p>
            </div>
        @else
            <div class="table-wrap">
                <table class="responsive-table">
                    <thead>
                    <tr>
                        <th>المعرف</th>
                        <th>المستخدم</th>
                        <th>الدور</th>
                        <th>الرصيد</th>
                        <th>اشتراكات نشطة</th>
                        <th>آخر صلاحية</th>
                        <th>مزامنة اللوحة</th>
                    </tr>
                    </thead>
                    <tbody>
                    @foreach ($accounts as $account)
                        @php $latest = $account->entitlements->first(); @endphp
                        <tr>
                            <td class="num" data-label="المعرف">#{{ $account->id }}</td>
                            <td data-label="المستخدم">
                                <span class="mono-copy-group">
                                    <strong>{{ $account->username }}</strong>
                                    <button
                                        type="button"
                                        class="mq-copy-btn"
                                        data-copy="{{ $account->username }}"
                                        aria-label="نسخ اسم المستخدم"
                                    >
                                        <x-admin.icon name="copy" size="14" />
                                    </button>
                                </span>
                                @php $contact = $account->phone ?? $account->email; @endphp
                                <div class="muted">
                                    @if ($contact)
                                        <span class="mono-copy-group">
                                            <span>{{ $contact }}</span>
                                            <button
                                                type="button"
                                                class="mq-copy-btn"
                                                data-copy="{{ $contact }}"
                                                aria-label="نسخ بيانات التواصل"
                                            >
                                                <x-admin.icon name="copy" size="14" />
                                            </button>
                                        </span>
                                    @else
                                        —
                                    @endif
                                </div>
                            </td>
                            <td data-label="الدور">
                                @if ($account->is_admin)
                                    <span class="badge badge-success">أدمن</span>
                                @else
                                    <span class="badge badge-neutral">مستخدم</span>
                                @endif
                            </td>
                            <td class="num" data-label="الرصيد"><strong>{{ $account->wallet?->balance_egp ?? 0 }} ج.م</strong></td>
                            <td class="num" data-label="اشتراكات نشطة">{{ $account->active_entitlements_count }}</td>
                            <td data-label="آخر صلاحية">
                                @if ($latest)
                                    @php
                                        $entitlementClass = $latest->status === 'active' ? 'badge-success' : 'badge-neutral';
                                    @endphp
                                    <span class="badge {{ $entitlementClass }}">{{ $latest->status }}</span>
                                    <span class="muted num">#{{ $latest->id }}</span>
                                @else
                                    —
                                @endif
                            </td>
                            <td data-label="مزامنة اللوحة">
                                @if ($account->last_panel_sync_error)
                                    <span class="badge badge-danger">خطأ</span>
                                    <div class="muted content-cell">{{ \Illuminate\Support\Str::limit($account->last_panel_sync_error, 80) }}</div>
                                @else
                                    <span class="num">{{ $account->last_panel_synced_at?->timezone('Africa/Cairo')->format('Y-m-d H:i') ?? '—' }}</span>
                                @endif
                            </td>
                        </tr>
                    @endforeach
                    </tbody>
                </table>
            </div>

            @if ($accounts->hasPages())
                <div class="pagination-wrap">
                    {{ $accounts->links('admin.partials.pagination') }}
                </div>
            @endif
        @endif
    </div>
@endsection
