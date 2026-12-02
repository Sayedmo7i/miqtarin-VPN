@extends('admin.layout')

@section('title', 'سجل SMS')
@section('heading', 'سجل الرسائل القصيرة')
@section('subtitle', 'آخر ١٠٠ رسالة واردة من جسر الدفع عبر SMS')

@section('actions')
    <a class="btn btn-secondary btn-sm" href="{{ route('admin.recharges.index') }}">
        <x-admin.icon name="wallet" size="16" />
        <span>طلبات الشحن</span>
    </a>
@endsection

@section('content')
    <section class="stats" aria-label="إحصائيات جسر SMS">
        <div class="stat">
            <div class="stat-top">
                <span class="label">آخر ويب هوك (القاهرة)</span>
                <span class="stat-icon-wrap">
                    <x-admin.icon name="clock" size="18" />
                </span>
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
                <span class="stat-icon-wrap">
                    <x-admin.icon name="alert-triangle" size="18" />
                </span>
            </div>
            <span class="value num">{{ $smsOps['failures']['last_24h'] ?? 0 }}</span>
        </div>

        <div class="stat">
            <div class="stat-top">
                <span class="label">فشل (إجمالي)</span>
                <span class="stat-icon-wrap">
                    <x-admin.icon name="alert-triangle" size="18" />
                </span>
            </div>
            <span class="value num">{{ $smsOps['failures']['total'] ?? 0 }}</span>
        </div>

        <div class="stat">
            <div class="stat-top">
                <span class="label">بانتظار المطابقة</span>
                <span class="stat-icon-wrap">
                    <x-admin.icon name="wallet" size="18" />
                </span>
            </div>
            <span class="value num">{{ $smsOps['awaiting_match'] ?? 0 }}</span>
        </div>

        <div class="stat">
            <div class="stat-top">
                <span class="label">نجاح (24 ساعة)</span>
                <span class="stat-icon-wrap">
                    <x-admin.icon name="check" size="18" />
                </span>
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
            <div class="filter-bar">
                <div class="filter-tabs" role="group" aria-label="تصفية حسب الحالة" data-filter-group="sms-logs-table">
                    <button type="button" class="mq-filter-tab is-active" data-filter-value="all" aria-pressed="true">الكل</button>
                    <button type="button" class="mq-filter-tab" data-filter-value="success" aria-pressed="false">ناجح</button>
                    <button type="button" class="mq-filter-tab" data-filter-value="awaiting" aria-pressed="false">بانتظار المطابقة</button>
                    <button type="button" class="mq-filter-tab" data-filter-value="failed" aria-pressed="false">فشل</button>
                </div>
                <div class="search-input-wrap">
                    <span class="search-input-icon"><x-admin.icon name="search" size="16" /></span>
                    <input
                        type="search"
                        placeholder="بحث في المرسل أو نص الرسالة..."
                        data-table-search="sms-logs-table"
                        aria-label="بحث في سجل الرسائل"
                    >
                </div>
            </div>

            <div class="table-wrap">
                <table id="sms-logs-table" class="responsive-table">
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
                            $filterStatus = match ($log->status) {
                                'success', 'matched' => 'success',
                                'failed', 'error', 'rejected' => 'failed',
                                default => 'awaiting',
                            };
                        @endphp
                        <tr data-status="{{ $filterStatus }}">
                            <td class="num" data-label="المعرف">#{{ $log->id }}</td>
                            <td data-label="الحالة"><span class="badge {{ $badgeClass }}">{{ $log->status }}</span></td>
                            <td data-label="المرسل">
                                @if ($log->sender)
                                    <span class="mono-copy-group">
                                        <span class="mono">{{ $log->sender }}</span>
                                        <button type="button" class="mq-copy-btn" data-copy="{{ $log->sender }}" aria-label="نسخ المرسل">
                                            <x-admin.icon name="copy" size="14" />
                                        </button>
                                    </span>
                                @else
                                    —
                                @endif
                            </td>
                            <td class="content-cell" data-label="المحتوى">{{ \Illuminate\Support\Str::limit($log->content, 120) }}</td>
                            <td class="num" data-label="طلب الشحن">{{ $log->recharge_request_id ? '#'.$log->recharge_request_id : '—' }}</td>
                            <td class="num" data-label="الوقت">{{ $log->created_at?->timezone('Africa/Cairo')->format('Y-m-d H:i') }}</td>
                        </tr>
                    @endforeach
                    </tbody>
                </table>
            </div>

            <div class="empty-state" data-filter-empty="sms-logs-table" hidden>
                <x-admin.icon name="filter" size="22" />
                <p>لا توجد رسائل مطابقة للتصفية الحالية.</p>
            </div>
        @endif
    </div>
@endsection
