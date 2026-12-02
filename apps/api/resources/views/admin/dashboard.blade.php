@extends('admin.layout')

@section('title', 'لوحة التحكم')
@section('heading', 'لوحة التحكم')
@section('subtitle', 'طلبات الشحن المعلقة، نشاط SMS، وأخطاء مزامنة Marzban')

@section('actions')
    <a class="btn btn-secondary btn-sm" href="{{ route('admin.recharges.index') }}">
        <x-admin.icon name="wallet" size="16" />
        <span>مراجعة الشحن</span>
    </a>
    <a class="btn btn-primary btn-sm" href="{{ route('admin.packages.create') }}">
        <x-admin.icon name="plus" size="16" />
        <span>باقة جديدة</span>
    </a>
@endsection

@section('content')
    <section class="stats" aria-label="ملخص التشغيل">
        <div class="stat {{ $pendingCount > 0 ? 'is-alert' : '' }}">
            <div class="stat-top">
                <span class="label">شحن معلّق</span>
                <span class="stat-icon-wrap">
                    <x-admin.icon name="wallet" size="18" />
                </span>
            </div>
            <span class="value num">{{ $pendingCount }}</span>
        </div>

        <div class="stat">
            <div class="stat-top">
                <span class="label">نجاح SMS (24س)</span>
                <span class="stat-icon-wrap">
                    <x-admin.icon name="check" size="18" />
                </span>
            </div>
            <span class="value num">{{ $smsOps['success_last_24h'] ?? 0 }}</span>
        </div>

        <div class="stat {{ ($smsOps['failures']['last_24h'] ?? 0) > 0 ? 'is-alert' : '' }}">
            <div class="stat-top">
                <span class="label">فشل SMS (24س)</span>
                <span class="stat-icon-wrap">
                    <x-admin.icon name="alert-triangle" size="18" />
                </span>
            </div>
            <span class="value num">{{ $smsOps['failures']['last_24h'] ?? 0 }}</span>
        </div>

        <div class="stat {{ $panelErrorCount > 0 ? 'is-alert' : '' }}">
            <div class="stat-top">
                <span class="label">أخطاء مزامنة اللوحة</span>
                <span class="stat-icon-wrap">
                    <x-admin.icon name="refresh-cw" size="18" />
                </span>
            </div>
            <span class="value num">{{ $panelErrorCount }}</span>
        </div>
    </section>

    <div class="ops-grid ops-stack">
        <section class="panel">
            <div class="panel-header">
                <div class="panel-title-group">
                    <h2 class="panel-title">حالة جسر SMS</h2>
                    <p class="panel-caption">مراقبة استقبال رسائل الدفع الآلي</p>
                </div>
                <a class="btn btn-secondary btn-sm" href="{{ route('admin.sms-logs.index') }}">سجل SMS</a>
            </div>
            <dl class="kv-list">
                <div class="kv-row">
                    <dt>آخر ويب هوك (القاهرة)</dt>
                    <dd class="num">
                        @if ($smsOps['last_webhook_at_cairo'] ?? null)
                            {{ \Illuminate\Support\Carbon::parse($smsOps['last_webhook_at_cairo'])->timezone('Africa/Cairo')->format('Y-m-d H:i') }}
                        @else
                            —
                        @endif
                    </dd>
                </div>
                <div class="kv-row">
                    <dt>بانتظار المطابقة</dt>
                    <dd class="num">{{ $smsOps['awaiting_match'] ?? 0 }}</dd>
                </div>
                <div class="kv-row">
                    <dt>إجمالي حالات الفشل</dt>
                    <dd class="num">{{ $smsOps['failures']['total'] ?? 0 }}</dd>
                </div>
            </dl>
        </section>

        <section class="panel">
            <div class="panel-header">
                <div class="panel-title-group">
                    <h2 class="panel-title">طلبات شحن معلقة</h2>
                    <p class="panel-caption">أحدث الطلبات بانتظار المراجعة أو المطابقة</p>
                </div>
                <a class="btn btn-secondary btn-sm" href="{{ route('admin.recharges.index') }}">عرض الكل</a>
            </div>
            @if ($pendingRecharges->isEmpty())
                <div class="empty-state">
                    <x-admin.icon name="check" size="24" />
                    <p>لا توجد طلبات شحن معلّقة حالياً.</p>
                </div>
            @else
                <div class="table-wrap">
                    <table class="responsive-table">
                        <thead>
                        <tr>
                            <th>#</th>
                            <th>المستخدم</th>
                            <th>المبلغ</th>
                            <th>اسم التحويل</th>
                            <th>الوقت</th>
                        </tr>
                        </thead>
                        <tbody>
                        @foreach ($pendingRecharges as $recharge)
                            <tr>
                                <td class="num" data-label="المعرف">#{{ $recharge->id }}</td>
                                <td data-label="المستخدم"><strong>{{ $recharge->user?->username ?? '—' }}</strong></td>
                                <td class="num" data-label="المبلغ">{{ $recharge->amount_egp }} ج.م</td>
                                <td data-label="اسم التحويل">{{ $recharge->transfer_name }}</td>
                                <td class="num" data-label="الوقت">{{ $recharge->created_at?->timezone('Africa/Cairo')->format('Y-m-d H:i') }}</td>
                            </tr>
                        @endforeach
                        </tbody>
                    </table>
                </div>
            @endif
        </section>
    </div>

    <section class="panel">
        <div class="panel-header">
            <div class="panel-title-group">
                <h2 class="panel-title">أحدث رسائل SMS</h2>
                <p class="panel-caption">آخر الإشعارات المستلمة عبر ويب هوك الدفع</p>
            </div>
            <a class="btn btn-secondary btn-sm" href="{{ route('admin.sms-logs.index') }}">عرض السجل الكامل</a>
        </div>
        @if ($recentSms->isEmpty())
            <div class="empty-state">
                <x-admin.icon name="message-square-text" size="24" />
                <p>لم يتم تسجيل رسائل SMS بعد.</p>
            </div>
        @else
            <div class="table-wrap">
                <table class="responsive-table">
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
                        @php
                            $badgeClass = match ($log->status) {
                                'success', 'matched' => 'badge-success',
                                'failed', 'error', 'rejected' => 'badge-danger',
                                default => '',
                            };
                        @endphp
                        <tr>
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
                            <td class="content-cell" data-label="المحتوى">{{ \Illuminate\Support\Str::limit($log->content, 100) }}</td>
                            <td class="num" data-label="الوقت">{{ $log->created_at?->timezone('Africa/Cairo')->format('Y-m-d H:i') }}</td>
                        </tr>
                    @endforeach
                    </tbody>
                </table>
            </div>
        @endif
    </section>

    <section class="panel">
        <div class="panel-header">
            <div class="panel-title-group">
                <h2 class="panel-title">أخطاء مزامنة Marzban</h2>
                <p class="panel-caption">مستخدمون بحاجة لمراجعة الربط مع لوحة العقد</p>
            </div>
            <a class="btn btn-secondary btn-sm" href="{{ route('admin.panel-sync.index') }}">عرض التفاصيل</a>
        </div>
        @if ($panelSyncErrors->isEmpty())
            <div class="empty-state">
                <x-admin.icon name="shield-check" size="24" />
                <p>لا توجد أخطاء مزامنة مسجّلة.</p>
            </div>
        @else
            <div class="table-wrap">
                <table class="responsive-table">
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
                            <td data-label="المستخدم"><strong>{{ $user->username }}</strong></td>
                            <td data-label="Marzban">
                                @if ($user->marzban_username)
                                    <span class="mono-copy-group">
                                        <span class="mono">{{ $user->marzban_username }}</span>
                                        <button type="button" class="mq-copy-btn" data-copy="{{ $user->marzban_username }}" aria-label="نسخ اسم Marzban">
                                            <x-admin.icon name="copy" size="14" />
                                        </button>
                                    </span>
                                @else
                                    —
                                @endif
                            </td>
                            <td class="content-cell" data-label="الخطأ">{{ \Illuminate\Support\Str::limit($user->last_panel_sync_error, 120) }}</td>
                            <td class="num" data-label="آخر مزامنة">{{ $user->last_panel_synced_at?->timezone('Africa/Cairo')->format('Y-m-d H:i') ?? '—' }}</td>
                        </tr>
                    @endforeach
                    </tbody>
                </table>
            </div>
        @endif
    </section>
@endsection
