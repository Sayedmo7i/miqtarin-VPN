@extends('admin.layout')

@section('title', 'سجل SMS')
@section('heading', 'سجل الرسائل القصيرة')
@section('subtitle', 'آخر ١٠٠ رسالة واردة من جسر الدفع عبر SMS')

@section('content')
    <section class="stats" aria-label="إحصائيات جسر SMS">
        <div class="stat">
            <div class="stat-top">
                <span class="label">آخر ويب هوك (القاهرة)</span>
                <x-admin.icon name="message-square-text" size="18" class="mq-icon stat-icon" />
            </div>
            <span class="value value-compact num">
                @if ($smsOps['last_webhook_at_cairo'] ?? null)
                    {{ \Illuminate\Support\Carbon::parse($smsOps['last_webhook_at_cairo'])->timezone('Africa/Cairo')->format('Y-m-d H:i') }}
                @else
                    —
                @endif
            </span>
        </div>

        <div class="stat {{ ($smsOps['failures']['last_24h'] ?? 0) > 0 ? 'is-alert' : '' }}">
            <div class="stat-top">
                <span class="label">فشل (24 ساعة)</span>
                <x-admin.icon name="alert-triangle" size="18" class="mq-icon stat-icon" />
            </div>
            <span class="value num">{{ $smsOps['failures']['last_24h'] ?? 0 }}</span>
        </div>

        <div class="stat">
            <div class="stat-top">
                <span class="label">فشل (إجمالي)</span>
                <x-admin.icon name="alert-triangle" size="18" class="mq-icon stat-icon" />
            </div>
            <span class="value num">{{ $smsOps['failures']['total'] ?? 0 }}</span>
        </div>

        <div class="stat">
            <div class="stat-top">
                <span class="label">بانتظار المطابقة</span>
                <x-admin.icon name="wallet" size="18" class="mq-icon stat-icon" />
            </div>
            <span class="value num">{{ $smsOps['awaiting_match'] ?? 0 }}</span>
        </div>

        <div class="stat">
            <div class="stat-top">
                <span class="label">نجاح (24 ساعة)</span>
                <x-admin.icon name="check" size="18" class="mq-icon stat-icon" />
            </div>
            <span class="value num">{{ $smsOps['success_last_24h'] ?? 0 }}</span>
        </div>
    </section>

    <div class="panel">
        @if ($logs->isEmpty())
            <div class="empty-state">
                <x-admin.icon name="message-square-text" size="24" />
                <p>لا توجد رسائل مسجلة بعد.</p>
            </div>
        @else
            <div class="table-wrap">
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
                        @php
                            $badgeClass = match ($log->status) {
                                'success', 'matched' => 'badge-success',
                                'failed', 'error', 'rejected' => 'badge-danger',
                                default => '',
                            };
                        @endphp
                        <tr>
                            <td class="num">#{{ $log->id }}</td>
                            <td><span class="badge {{ $badgeClass }}">{{ $log->status }}</span></td>
                            <td class="mono">{{ $log->sender ?? '—' }}</td>
                            <td class="content-cell">{{ \Illuminate\Support\Str::limit($log->content, 120) }}</td>
                            <td class="num">{{ $log->recharge_request_id ? '#'.$log->recharge_request_id : '—' }}</td>
                            <td class="num">{{ $log->created_at?->timezone('Africa/Cairo')->format('Y-m-d H:i') }}</td>
                        </tr>
                    @endforeach
                    </tbody>
                </table>
            </div>
        @endif
    </div>
@endsection
