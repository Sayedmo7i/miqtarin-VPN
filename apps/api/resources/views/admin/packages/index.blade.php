@extends('admin.layout')

@section('title', 'الباقات')
@section('heading', 'الباقات وملفات الاتصال')
@section('subtitle', 'إدارة الباقات وخصائص connection profile المستخدمة في التصدير')

@section('actions')
    <a class="btn btn-primary" href="{{ route('admin.packages.create') }}">
        <x-admin.icon name="plus" size="18" />
        <span>باقة جديدة</span>
    </a>
@endsection

@section('content')
    <div class="panel">
        @if ($packages->isEmpty())
            <div class="empty-state">
                <x-admin.icon name="package" size="24" />
                <p>لا توجد باقات بعد. أنشئ أول باقة للبدء.</p>
                <a class="btn btn-primary btn-sm" href="{{ route('admin.packages.create') }}">
                    <x-admin.icon name="plus" size="16" />
                    <span>إنشاء باقة</span>
                </a>
            </div>
        @else
            <div class="table-wrap">
                <table>
                    <thead>
                    <tr>
                        <th>الاسم</th>
                        <th>السعر</th>
                        <th>الحصة / المدة</th>
                        <th>ملف الاتصال</th>
                        <th>الحالة</th>
                        <th>إجراءات</th>
                    </tr>
                    </thead>
                    <tbody>
                    @foreach ($packages as $package)
                        <tr>
                            <td>
                                <strong>{{ $package->name }}</strong>
                                <div class="muted num">#{{ $package->id }}</div>
                            </td>
                            <td class="num">{{ $package->price_egp }} ج.م</td>
                            <td class="num">
                                {{ $package->traffic_quota_gb }} غ · {{ $package->duration_days }} يوم · {{ $package->concurrent_connection_limit }} اتصال
                            </td>
                            <td class="content-cell">
                                <span class="mono">{{ $package->profile_type }} · {{ $package->profile_host }}:{{ $package->profile_port }}</span>
                                <div class="muted mono">{{ $package->profile_security }} / {{ $package->profile_network ?? '—' }}</div>
                            </td>
                            <td>
                                @if ($package->is_active)
                                    <span class="badge badge-success">نشطة</span>
                                @else
                                    <span class="badge badge-neutral">متوقفة</span>
                                @endif
                            </td>
                            <td class="actions">
                                <a class="btn btn-secondary btn-sm" href="{{ route('admin.packages.edit', $package) }}">
                                    <x-admin.icon name="pencil" size="16" />
                                    <span>تعديل</span>
                                </a>
                                <form
                                    method="post"
                                    action="{{ route('admin.packages.destroy', $package) }}"
                                    data-confirm="هل أنت متأكد من حذف الباقة «{{ $package->name }}»؟"
                                >
                                    @csrf
                                    @method('DELETE')
                                    <button type="submit" class="btn btn-danger btn-sm">
                                        <x-admin.icon name="trash-2" size="16" />
                                        <span>حذف</span>
                                    </button>
                                </form>
                            </td>
                        </tr>
                    @endforeach
                    </tbody>
                </table>
            </div>
        @endif
    </div>
@endsection
