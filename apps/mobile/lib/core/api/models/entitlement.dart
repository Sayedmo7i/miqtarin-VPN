class Entitlement {
  const Entitlement({
    required this.id,
    required this.packageId,
    required this.status,
    required this.durationDays,
    required this.trafficQuotaGb,
    required this.trafficUsedGb,
    required this.trafficExhausted,
    this.packageName,
    this.startsAt,
    this.endsAt,
    this.queuePosition,
  });

  factory Entitlement.fromJson(Map<String, dynamic> json) {
    return Entitlement(
      id: json['id'] as int,
      packageId: json['package_id'] as int,
      packageName: json['package_name'] as String?,
      status: json['status'] as String,
      startsAt: json['starts_at'] as String?,
      endsAt: json['ends_at'] as String?,
      durationDays: json['duration_days'] as int,
      trafficQuotaGb: json['traffic_quota_gb'] as int,
      trafficUsedGb: (json['traffic_used_gb'] as num).toDouble(),
      trafficExhausted: json['traffic_exhausted'] as bool,
      queuePosition: json['queue_position'] as int?,
    );
  }

  final int id;
  final int packageId;
  final String? packageName;
  final String status;
  final String? startsAt;
  final String? endsAt;
  final int durationDays;
  final int trafficQuotaGb;
  final double trafficUsedGb;
  final bool trafficExhausted;
  final int? queuePosition;

  bool get isActive => status == 'active';
  bool get isQueued => status == 'queued';
}