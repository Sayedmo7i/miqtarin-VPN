@extends('admin.layout')

@section('title', 'سجل SMS')
@section('heading', 'سجل الرسائل القصيرة')
@section('subtitle', 'آخر ١٠٠ رسالة من جسر الدفع عبر SMS')

@section('content')
    <div class="stats">
        <div class="stat">
            <span class="label">آخر ويب هوك (القاهرة)</span>
            <span class="value" style="font-size:1.125rem">
                @if ($smsOps['last_webhook_at_cairo'] ?? null)
                    {{ \Illuminate\Support\Carbon::parse($smsOps['last_webhook_at_cairo'])->timezone('Africa/Cairo')->format('Y-m-d H:i') }}
                @else
                    —
                @endif
            </span>
        </div>
        <div class="stat {{ ($smsOps['failures']['last_24h'] ?? 0) > 0 ? 'alert' : '' }}">
            <span class="label">فشل (24 ساعة)</span>
            <span class="value">{{ $smsOps['failures']['last_24h'] ?? 0 }}</span>
        </div>
        <div class="stat">
            <span class="label">فشل (إجمالي)</span>
            <span class="value">{{ $smsOps['failures']['total'] ?? 0 }}</span>
        </div>
        <div class="stat">
            <span class="label">بانتظار المطابقة</span>
            <span class="value">{{ $smsOps['awaiting_match'] ?? 0 }}</span>
        </div>
        <div class="stat">
            <span class="label">نجاح (24 ساعة)</span>
            <span class="value">{{ $smsOps['success_last_24h'] ?? 0 }}</span>
        </div>
    </div>

    <div class="panel">
        @if ($logs->isEmpty())
            <p class="empty">لا توجد رسائل مسجلة بعد.</p>
        @else
            <table>
                <thead>
                <tr>
                    <th>المعرف</th>
                    <th>الحالة</th>
                    <th>المرسل</th>
                    <th>المحتوى</th>
                    <th>طلب الشحن</th>
                    <th>الوقت</th>
                </tr>
                </thead>
                <tbody>
                @foreach ($logs as $log)
                    <tr>
                        <td>{{ $log->id }}</td>
                        <td><span class="badge">{{ $log->status }}</span></td>
                        <td>{{ $log->sender ?? '—' }}</td>
                        <td class="content-cell">{{ \Illuminate\Support\Str::limit($log->content, 120) }}</td>
                        <td>{{ $log->recharge_request_id ?? '—' }}</td>
                        <td>{{ $log->created_at?->timezone('Africa/Cairo')->format('Y-m-d H:i') }}</td>
                    </tr>
                @endforeach
                </tbody>
            </table>
        @endif
    </div>
@endsection
