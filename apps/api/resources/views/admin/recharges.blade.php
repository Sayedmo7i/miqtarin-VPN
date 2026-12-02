@extends('admin.layout')

@section('title', 'طلبات الشحن')
@section('heading', 'طلبات الشحن المعلقة')
@section('subtitle', 'اعتماد يدوي أو رفض مع تسجيل السبب عند فشل المطابقة التلقائية')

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
            <div class="table-wrap">
                <table>
                    <thead>
                    <tr>
                        <th>المعرف</th>
                        <th>المستخدم</th>
                        <th>المبلغ</th>
                        <th>اسم التحويل</th>
                        <th>البوابة</th>
                        <th>تاريخ الطلب</th>
                        <th>إجراءات</th>
                    </tr>
                    </thead>
                    <tbody>
                    @foreach ($recharges as $recharge)
                        <tr>
                            <td class="num">#{{ $recharge->id }}</td>
                            <td><strong>{{ $recharge->user?->username ?? '—' }}</strong></td>
                            <td class="num">{{ $recharge->amount_egp }} ج.م</td>
                            <td>{{ $recharge->transfer_name }}</td>
                            <td><span class="badge badge-neutral mono">{{ $recharge->gateway_code }}</span></td>
                            <td class="num">{{ $recharge->created_at?->timezone('Africa/Cairo')->format('Y-m-d H:i') }}</td>
                            <td class="actions">
                                <form method="post" action="{{ route('admin.recharges.approve', $recharge) }}">
                                    @csrf
                                    <button type="submit" class="btn btn-approve btn-sm">
                                        <x-admin.icon name="check" size="16" />
                                        <span>اعتماد</span>
                                    </button>
                                </form>
                                <form method="post" action="{{ route('admin.recharges.reject', $recharge) }}">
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
                            </td>
                        </tr>
                    @endforeach
                    </tbody>
                </table>
            </div>
        </div>
    @endif
@endsection
