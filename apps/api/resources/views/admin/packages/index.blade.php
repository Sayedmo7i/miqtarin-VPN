@extends('admin.layout')

@section('title', 'الباقات')
@section('heading', 'الباقات وملفات الاتصال')
@section('subtitle', 'CRUD للباقات وخصائص connection profile (نفس حقول Admin API)')

@section('actions')
    <a class="btn btn-primary" href="{{ route('admin.packages.create') }}">باقة جديدة</a>
@endsection

@section('content')
    <div class="panel">
        @if ($packages->isEmpty())
            <p class="empty">لا باقات بعد. أنشئ أول باقة للبدء.</p>
        @else
            <table>
                <thead>
                <tr>
                    <th>الاسم</th>
                    <th>السعر</th>
                    <th>الحصة / المدة</th>
                    <th>الملف</th>
                    <th>نشطة</th>
                    <th>إجراءات</th>
                </tr>
                </thead>
                <tbody>
                @foreach ($packages as $package)
                    <tr>
                        <td>
                            <strong>{{ $package->name }}</strong>
                            <div class="muted">#{{ $package->id }}</div>
                        </td>
                        <td>{{ $package->price_egp }} ج.م</td>
                        <td>{{ $package->traffic_quota_gb }} غ · {{ $package->duration_days }} يوم · {{ $package->concurrent_connection_limit }} اتصال</td>
                        <td class="content-cell">
                            {{ $package->profile_type }} · {{ $package->profile_host }}:{{ $package->profile_port }}
                            <div class="muted">{{ $package->profile_security }} / {{ $package->profile_network ?? '—' }}</div>
                        </td>
                        <td>{{ $package->is_active ? 'نعم' : 'لا' }}</td>
                        <td class="actions">
                            <a class="btn btn-secondary" href="{{ route('admin.packages.edit', $package) }}">تعديل</a>
                            <form method="post" action="{{ route('admin.packages.destroy', $package) }}" onsubmit="return confirm('حذف هذه الباقة؟');">
                                @csrf
                                @method('DELETE')
                                <button type="submit" class="btn btn-danger">حذف</button>
                            </form>
                        </td>
                    </tr>
                @endforeach
                </tbody>
            </table>
        @endif
    </div>
@endsection
