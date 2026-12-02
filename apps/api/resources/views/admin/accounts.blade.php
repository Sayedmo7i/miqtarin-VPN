@extends('admin.layout')

@section('title', 'الحسابات')
@section('heading', 'الحسابات والصلاحيات')
@section('subtitle', 'عرض المحفظة، الاشتراكات النشطة، وحالة مزامنة اللوحة')

@section('content')
    <form class="toolbar panel" method="get" action="{{ route('admin.accounts.index') }}">
        <div class="field field-inline">
            <label for="q">بحث في الحسابات</label>
            <input
                id="q"
                type="search"
                name="q"
                value="{{ $search }}"
                placeholder="اسم مستخدم، بريد إلكتروني، هاتف، أو Marzban"
            >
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
        @if ($accounts->isEmpty())
            <div class="empty-state">
                <x-admin.icon name="users" size="24" />
                <p>لا توجد حسابات مطابقة لمعايير البحث.</p>
            </div>
        @else
            <div class="table-wrap">
                <table>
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
                            <td class="num">#{{ $account->id }}</td>
                            <td>
                                <strong>{{ $account->username }}</strong>
                                <div class="muted">{{ $account->phone ?? $account->email ?? '—' }}</div>
                            </td>
                            <td>
                                @if ($account->is_admin)
                                    <span class="badge badge-success">أدمن</span>
                                @else
                                    <span class="badge badge-neutral">مستخدم</span>
                                @endif
                            </td>
                            <td class="num">{{ $account->wallet?->balance_egp ?? 0 }} ج.م</td>
                            <td class="num">{{ $account->active_entitlements_count }}</td>
                            <td>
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
                            <td>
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
