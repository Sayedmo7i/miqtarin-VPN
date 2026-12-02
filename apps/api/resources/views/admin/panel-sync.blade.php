@extends('admin.layout')

@section('title', 'مزامنة Marzban')
@section('heading', 'حالة مزامنة اللوحة')
@section('subtitle', 'مستخدمون لديهم last_panel_sync_error — Marzban بنية تحتية فقط وليست لوحة فوترة')

@section('content')
    <div class="panel">
        @if ($users->isEmpty())
            <div class="empty-state">
                <x-admin.icon name="shield-check" size="24" />
                <p>لا توجد أخطاء مزامنة حالياً.</p>
            </div>
        @else
            <div class="table-wrap">
                <table>
                    <thead>
                    <tr>
                        <th>المعرف</th>
                        <th>المستخدم</th>
                        <th>Marzban</th>
                        <th>آخر مزامنة ناجحة</th>
                        <th>الخطأ</th>
                    </tr>
                    </thead>
                    <tbody>
                    @foreach ($users as $user)
                        <tr>
                            <td class="num">#{{ $user->id }}</td>
                            <td><strong>{{ $user->username }}</strong></td>
                            <td class="mono">{{ $user->marzban_username ?? '—' }}</td>
                            <td class="num">{{ $user->last_panel_synced_at?->timezone('Africa/Cairo')->format('Y-m-d H:i') ?? '—' }}</td>
                            <td class="content-cell">
                                <span class="badge badge-danger">تعذر المزامنة</span>
                                <div class="muted">{{ $user->last_panel_sync_error }}</div>
                            </td>
                        </tr>
                    @endforeach
                    </tbody>
                </table>
            </div>
        @endif
    </div>
@endsection
