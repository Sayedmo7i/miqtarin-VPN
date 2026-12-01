@extends('admin.layout')

@section('title', 'طلبات الشحن المعلقة')

@section('content')
    <p class="muted">اعتماد يدوي عند فشل المطابقة التلقائية. واجهة API: <code>POST /api/admin/recharges/{id}/approve</code></p>

    @if ($recharges->isEmpty())
        <p>لا توجد طلبات شحن معلقة حالياً.</p>
    @else
        <table>
            <thead>
                <tr>
                    <th>المعرف</th>
                    <th>المستخدم</th>
                    <th>المبلغ (ج.م)</th>
                    <th>اسم التحويل</th>
                    <th>البوابة</th>
                    <th>تاريخ الطلب</th>
                    <th>إجراءات</th>
                </tr>
            </thead>
            <tbody>
                @foreach ($recharges as $recharge)
                    <tr>
                        <td>{{ $recharge->id }}</td>
                        <td>{{ $recharge->user?->username ?? '—' }}</td>
                        <td>{{ $recharge->amount_egp }}</td>
                        <td>{{ $recharge->transfer_name }}</td>
                        <td>{{ $recharge->gateway_code }}</td>
                        <td>{{ $recharge->created_at?->timezone('Africa/Cairo')->format('Y-m-d H:i') }}</td>
                        <td class="actions">
                            <form method="post" action="{{ route('admin.recharges.approve', $recharge) }}">
                                @csrf
                                <button type="submit" class="btn-approve">اعتماد</button>
                            </form>
                            <form method="post" action="{{ route('admin.recharges.reject', $recharge) }}">
                                @csrf
                                <input type="text" name="reason" placeholder="سبب الرفض" required minlength="3" maxlength="500">
                                <button type="submit" class="btn-reject">رفض</button>
                            </form>
                        </td>
                    </tr>
                @endforeach
            </tbody>
        </table>
    @endif
@endsection