@extends('admin.layout')

@section('title', 'لوحة التحكم')
@section('heading', 'لوحة التحكم')
@section('subtitle', 'طلبات الشحن المعلقة، نشاط SMS، وأخطاء مزامنة Marzban')

@section('content')
    <div class="stats">
        <div class="stat {{ $pendingCount > 0 ? 'alert' : '' }}">
            <span class="label">شحن معلّق</span>
            <span class="value">{{ $pendingCount }}</span>
        </div>
        <div class="stat">
            <span class="label">نجاح SMS (24س)</span>
            <span class="value">{{ $smsOps['success_last_24h'] ?? 0 }}</span>
        </div>
        <div class="stat {{ ($smsOps['failures']['last_24h'] ?? 0) > 0 ? 'alert' : '' }}">
            <span class="label">فشل SMS (24س)</span>
            <span class="value">{{ $smsOps['failures']['last_24h'] ?? 0 }}</span>
        </div>
        <div class="stat {{ $panelErrorCount > 0 ? 'alert' : '' }}">
            <span class="label">أخطاء مزامنة اللوحة</span>
            <span class="value">{{ $panelErrorCount }}</span>
        </div>
    </div>

    <div class="panel">
        <h2 style="margin:0 0 8px;font-size:1.125rem">جسر SMS</h2>
        <p class="muted" style="margin:0">
            آخر ويب هوك:
            @if ($smsOps['last_webhook_at_cairo'] ?? null)
                {{ \Illuminate\Support\Carbon::parse($smsOps['last_webhook_at_cairo'])->timezone('Africa/Cairo')->format('Y-m-d H:i') }} (القاهرة)
            @else
                —
            @endif
            · بانتظار المطابقة: {{ $smsOps['awaiting_match'] ?? 0 }}
            · فشل إجمالي: {{ $smsOps['failures']['total'] ?? 0 }}
        </p>
    </div>

    <div class="panel">
        <div class="toolbar">
            <h2 style="margin:0;font-size:1.125rem;flex:1">طلبات شحن معلقة</h2>
            <a class="btn btn-secondary" href="{{ route('admin.recharges.index') }}">عرض الكل</a>
        </div>
        @if ($pendingRecharges->isEmpty())
            <p class="empty">لا توجد طلبات معلّقة.</p>
        @else
            <table>
                <thead>
                <tr>
                    <th>#</th>
                    <th>المستخدم</th>
                    <th>المبلغ</th>
                    <th>التحويل</th>
                    <th>الوقت</th>
                </tr>
                </thead>
                <tbody>
                @foreach ($pendingRecharges as $recharge)
                    <tr>
                        <td>{{ $recharge->id }}</td>
                        <td>{{ $recharge->user?->username ?? '—' }}</td>
                        <td>{{ $recharge->amount_egp }} ج.م</td>
                        <td>{{ $recharge->transfer_name }}</td>
                        <td>{{ $recharge->created_at?->timezone('Africa/Cairo')->format('Y-m-d H:i') }}</td>
                    </tr>
                @endforeach
                </tbody>
            </table>
        @endif
    </div>

    <div class="panel">
        <div class="toolbar">
            <h2 style="margin:0;font-size:1.125rem;flex:1">أحدث رسائل SMS</h2>
            <a class="btn btn-secondary" href="{{ route('admin.sms-logs.index') }}">سجل SMS</a>
        </div>
        @if ($recentSms->isEmpty())
            <p class="empty">لا رسائل بعد.</p>
        @else
            <table>
                <thead>
                <tr>
                    <th>الحالة</th>
                    <th>المرسل</th>
                    <th>المحتوى</th>
                    <th>الوقت</th>
                </tr>
                </thead>
                <tbody>
                @foreach ($recentSms as $log)
                    <tr>
                        <td><span class="badge">{{ $log->status }}</span></td>
                        <td>{{ $log->sender ?? '—' }}</td>
                        <td class="content-cell">{{ \Illuminate\Support\Str::limit($log->content, 100) }}</td>
                        <td>{{ $log->created_at?->timezone('Africa/Cairo')->format('Y-m-d H:i') }}</td>
                    </tr>
                @endforeach
                </tbody>
            </table>
        @endif
    </div>

    <div class="panel">
        <div class="toolbar">
            <h2 style="margin:0;font-size:1.125rem;flex:1">أخطاء مزامنة Marzban</h2>
            <a class="btn btn-secondary" href="{{ route('admin.panel-sync.index') }}">التفاصيل</a>
        </div>
        @if ($panelSyncErrors->isEmpty())
            <p class="empty">لا أخطاء مزامنة مسجّلة.</p>
        @else
            <table>
                <thead>
                <tr>
                    <th>المستخدم</th>
                    <th>Marzban</th>
                    <th>الخطأ</th>
                    <th>آخر مزامنة</th>
                </tr>
                </thead>
                <tbody>
                @foreach ($panelSyncErrors as $user)
                    <tr>
                        <td>{{ $user->username }}</td>
                        <td>{{ $user->marzban_username ?? '—' }}</td>
                        <td class="content-cell">{{ \Illuminate\Support\Str::limit($user->last_panel_sync_error, 120) }}</td>
                        <td>{{ $user->last_panel_synced_at?->timezone('Africa/Cairo')->format('Y-m-d H:i') ?? '—' }}</td>
                    </tr>
                @endforeach
                </tbody>
            </table>
        @endif
    </div>
@endsection
