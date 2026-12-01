@extends('admin.layout')

@section('title', 'سجل الرسائل القصيرة')

@section('content')
    <div class="ops-summary">
        <h2 style="font-size:1rem;margin:0 0 0.5rem;">ملخص جسر SMS</h2>
        <ul class="muted" style="list-style:none;padding:0;margin:0 0 1rem;display:flex;flex-wrap:wrap;gap:1rem 1.5rem;">
            <li>آخر ويب هوك:
                @if ($smsOps['last_webhook_at_cairo'] ?? null)
                    {{ \Illuminate\Support\Carbon::parse($smsOps['last_webhook_at_cairo'])->timezone('Africa/Cairo')->format('Y-m-d H:i') }} (القاهرة)
                @else
                    —
                @endif
            </li>
            <li>فشل (24 ساعة): <strong>{{ $smsOps['failures']['last_24h'] ?? 0 }}</strong></li>
            <li>فشل (إجمالي): <strong>{{ $smsOps['failures']['total'] ?? 0 }}</strong></li>
            <li>بانتظار المطابقة: <strong>{{ $smsOps['awaiting_match'] ?? 0 }}</strong></li>
            <li>نجاح (24 ساعة): <strong>{{ $smsOps['success_last_24h'] ?? 0 }}</strong></li>
        </ul>
    </div>

    <p class="muted">آخر ١٠٠ رسالة واردة من جسر الدفع عبر SMS.</p>

    @if ($logs->isEmpty())
        <p>لا توجد رسائل مسجلة بعد.</p>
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
                        <td>{{ $log->status }}</td>
                        <td>{{ $log->sender ?? '—' }}</td>
                        <td class="content-cell">{{ \Illuminate\Support\Str::limit($log->content, 120) }}</td>
                        <td>{{ $log->recharge_request_id ?? '—' }}</td>
                        <td>{{ $log->created_at?->timezone('Africa/Cairo')->format('Y-m-d H:i') }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    @endif
@endsection