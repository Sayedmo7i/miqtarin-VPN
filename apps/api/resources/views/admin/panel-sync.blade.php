@extends('admin.layout')

@section('title', 'مزامنة Marzban')
@section('heading', 'حالة مزامنة اللوحة')
@section('subtitle', 'مستخدمون لديهم last_panel_sync_error — Marzban بنية تحتية فقط وليست لوحة فوترة')

@section('actions')
    <a class="btn btn-secondary btn-sm" href="{{ route('admin.accounts.index') }}">
        <x-admin.icon name="users" size="16" />
        <span>كل الحسابات</span>
    </a>
@endsection

@section('content')
    <div class="panel">
        @if ($users->isEmpty())
            <div class="empty-state">
                <x-admin.icon name="shield-check" size="24" />
                <p>لا توجد أخطاء مزامنة حالياً.</p>
            </div>
        @else
            <div class="filter-bar">
                <div class="panel-title-group">
                    <h2 class="panel-title">سجل تعثر المزامنة ({{ $users->count() }})</h2>
                    <p class="panel-caption">حسابات تحتاج إلى إعادة محاولة المزامنة أو مراجعة اتصال Marzban</p>
                </div>
                <div class="search-input-wrap">
                    <span class="search-input-icon"><x-admin.icon name="search" size="16" /></span>
                    <input
                        type="search"
                        placeholder="تصفية بالمستخدم أو اسم Marzban أو رسالة الخطأ..."
                        data-table-search="panel-sync-table"
                        aria-label="تصفية أخطاء المزامنة"
                    >
                </div>
            </div>

            <div class="table-wrap">
                <table id="panel-sync-table" class="responsive-table">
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
                            <td class="num" data-label="المعرف">#{{ $user->id }}</td>
                            <td data-label="المستخدم"><strong>{{ $user->username }}</strong></td>
                            <td class="mono" data-label="Marzban">
                                @if ($user->marzban_username)
                                    <span class="mono-copy-group">
                                        <span>{{ $user->marzban_username }}</span>
                                        <button
                                            type="button"
                                            class="mq-copy-btn"
                                            data-copy="{{ $user->marzban_username }}"
                                            aria-label="نسخ معرف Marzban"
                                        >
                                            <x-admin.icon name="copy" size="14" />
                                        </button>
                                    </span>
                                @else
                                    —
                                @endif
                            </td>
                            <td class="num" data-label="آخر مزامنة ناجحة">{{ $user->last_panel_synced_at?->timezone('Africa/Cairo')->format('Y-m-d H:i') ?? '—' }}</td>
                            <td class="content-cell" data-label="الخطأ">
                                <span class="badge badge-danger">تعذر المزامنة</span>
                                <div class="muted">{{ $user->last_panel_sync_error }}</div>
                            </td>
                        </tr>
                    @endforeach
                    </tbody>
                </table>
            </div>

            <div class="empty-state" data-filter-empty="panel-sync-table" hidden>
                <x-admin.icon name="search" size="22" />
                <p>لا توجد حالات مطابقة لعبارة التصفية.</p>
            </div>
        @endif
    </div>
@endsection
