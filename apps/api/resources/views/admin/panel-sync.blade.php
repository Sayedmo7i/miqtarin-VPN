@extends('admin.layout')

@section('title', 'مزامنة Marzban')
@section('heading', 'حالة مزامنة اللوحة')
@section('subtitle', 'مستخدمون لديهم last_panel_sync_error — Marzban بنية تحتية فقط، ليست لوحة فوترة')

@section('content')
    <div class="panel">
        @if ($users->isEmpty())
            <p class="empty">لا أخطاء مزامنة حالياً.</p>
        @else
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
                        <td>{{ $user->id }}</td>
                        <td>{{ $user->username }}</td>
                        <td>{{ $user->marzban_username ?? '—' }}</td>
                        <td>{{ $user->last_panel_synced_at?->timezone('Africa/Cairo')->format('Y-m-d H:i') ?? '—' }}</td>
                        <td class="content-cell">{{ $user->last_panel_sync_error }}</td>
                    </tr>
                @endforeach
                </tbody>
            </table>
        @endif
    </div>
@endsection
