@extends('admin.layout')

@section('title', 'طلبات الشحن')
@section('heading', 'طلبات الشحن المعلقة')
@section('subtitle', 'اعتماد يدوي أو رفض مع تسجيل السبب عند فشل المطابقة التلقائية')

@section('actions')
    <a class="btn btn-secondary btn-sm" href="{{ route('admin.sms-logs.index') }}">
        <x-admin.icon name="message-square-text" size="16" />
        <span>فحص رسائل SMS</span>
    </a>
@endsection

@section('content')
    @if ($recharges->isEmpty())
        <div class="panel">
            <div class="empty-state">
                <x-admin.icon name="check" size="24" />
                <p>لا توجد طلبات شحن معلقة حالياً.</p>
            </div>
        </div>
    @else
        <div class="panel">
            <div class="filter-bar">
                <div class="panel-title-group">
                    <h2 class="panel-title">قائمة المراجعة ({{ $recharges->count() }})</h2>
                    <p class="panel-caption">يمكنك البحث باسم المستخدم أو رقم الهاتف أو البوابة</p>
                </div>
                <div class="search-input-wrap">
                    <span class="search-input-icon"><x-admin.icon name="search" size="16" /></span>
                    <input
                        type="search"
                        placeholder="تصفية سريعة في الطلبات..."
                        data-table-search="recharges-table"
                        aria-label="تصفية طلبات الشحن"
                    >
                </div>
            </div>

            <div class="table-wrap">
                <table id="recharges-table" class="responsive-table">
                    <thead>
                    <tr>
                        <th>المعرف</th>
                        <th>المستخدم</th>
                        <th>المبلغ</th>
                        <th>اسم / رقم التحويل</th>
                        <th>البوابة</th>
                        <th>تاريخ الطلب</th>
                        <th>إجراءات</th>
                    </tr>
                    </thead>
                    <tbody>
                    @foreach ($recharges as $recharge)
                        <tr>
                            <td class="num" data-label="المعرف">#{{ $recharge->id }}</td>
                            <td data-label="المستخدم"><strong>{{ $recharge->user?->username ?? '—' }}</strong></td>
                            <td class="num" data-label="المبلغ"><strong>{{ $recharge->amount_egp }} ج.م</strong></td>
                            <td data-label="التحويل">
                                <span class="mono-copy-group">
                                    <span>{{ $recharge->transfer_name }}</span>
                                    <button type="button" class="mq-copy-btn" data-copy="{{ $recharge->transfer_name }}" aria-label="نسخ بيانات التحويل">
                                        <x-admin.icon name="copy" size="14" />
                                    </button>
                                </span>
                            </td>
                            <td data-label="البوابة"><span class="badge badge-neutral mono">{{ $recharge->gateway_code }}</span></td>
                            <td class="num" data-label="التاريخ">{{ $recharge->created_at?->timezone('Africa/Cairo')->format('Y-m-d H:i') }}</td>
                            <td class="actions-cell" data-label="إجراءات">
                                <div class="recharge-actions-cell">
                                    <div class="recharge-action-row">
                                        <form method="post" action="{{ route('admin.recharges.approve', $recharge) }}">
                                            @csrf
                                            <button type="submit" class="btn btn-approve btn-sm">
                                                <x-admin.icon name="check" size="16" />
                                                <span>اعتماد</span>
                                            </button>
                                        </form>
                                        <form class="reject-inline-form" method="post" action="{{ route('admin.recharges.reject', $recharge) }}">
                                            @csrf
                                            <label class="sr-only" for="reject-reason-{{ $recharge->id }}">سبب الرفض للطلب {{ $recharge->id }}</label>
                                            <input
                                                id="reject-reason-{{ $recharge->id }}"
                                                class="reject-input"
                                                type="text"
                                                name="reason"
                                                placeholder="سبب الرفض"
                                                required
                                                minlength="3"
                                                maxlength="500"
                                            >
                                            <button type="submit" class="btn btn-reject btn-sm">رفض</button>
                                        </form>
                                    </div>
                                    <div class="reason-chips" aria-label="أسباب رفض سريعة">
                                        <button
                                            type="button"
                                            class="mq-chip-btn"
                                            data-fill-target="reject-reason-{{ $recharge->id }}"
                                            data-fill-value="لم يتم استلام التحويل"
                                        >لم يصل التحويل</button>
                                        <button
                                            type="button"
                                            class="mq-chip-btn"
                                            data-fill-target="reject-reason-{{ $recharge->id }}"
                                            data-fill-value="المبلغ المحول غير مطابق"
                                        >مبلغ غير مطابق</button>
                                    </div>
                                </div>
                            </td>
                        </tr>
                    @endforeach
                    </tbody>
                </table>
            </div>

            <div class="empty-state" data-filter-empty="recharges-table" hidden>
                <x-admin.icon name="search" size="22" />
                <p>لا توجد طلبات مطابقة لعبارة البحث.</p>
            </div>
        </div>
    @endif
@endsection
