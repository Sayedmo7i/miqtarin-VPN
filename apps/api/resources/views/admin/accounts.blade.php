@extends('admin.layout')

@section('title', 'الحسابات')
@section('heading', 'الحسابات والصلاحيات')
@section('subtitle', 'عرض المحفظة، الاشتراكات النشطة، وحالة مزامنة اللوحة')

@section('content')
    <form class="toolbar panel" method="get" action="{{ route('admin.accounts.index') }}">
        <div class="field" style="flex:1;margin:0;min-width:220px">
            <label for="q">بحث</label>
            <input id="q" type="text" name="q" value="{{ $search }}" placeholder="اسم مستخدم، بريد، هاتف، Marzban">
        </div>
        <button type="submit" class="btn btn-primary" style="align-self:end">بحث</button>
    </form>

    <div class="panel">
        @if ($accounts->isEmpty())
            <p class="empty">لا حسابات مطابقة.</p>
        @else
            <table>
                <thead>
                <tr>
                    <th>المعرف</th>
                    <th>المستخدم</th>
                    <th>أدمن</th>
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
                        <td>{{ $account->id }}</td>
                        <td>
                            <strong>{{ $account->username }}</strong>
                            <div class="muted">{{ $account->phone ?? $account->email ?? '—' }}</div>
                        </td>
                        <td>{{ $account->is_admin ? 'نعم' : 'لا' }}</td>
                        <td>{{ $account->wallet?->balance_egp ?? 0 }} ج.م</td>
                        <td>{{ $account->active_entitlements_count }}</td>
                        <td>
                            @if ($latest)
                                <span class="badge">{{ $latest->status }}</span>
                                #{{ $latest->id }}
                            @else
                                —
                            @endif
                        </td>
                        <td>
                            @if ($account->last_panel_sync_error)
                                <span class="badge badge-danger">خطأ</span>
                                <div class="muted content-cell">{{ \Illuminate\Support\Str::limit($account->last_panel_sync_error, 80) }}</div>
                            @else
                                {{ $account->last_panel_synced_at?->timezone('Africa/Cairo')->format('Y-m-d H:i') ?? '—' }}
                            @endif
                        </td>
                    </tr>
                @endforeach
                </tbody>
            </table>
            <div style="margin-top:16px">{{ $accounts->links() }}</div>
        @endif
    </div>
@endsection
