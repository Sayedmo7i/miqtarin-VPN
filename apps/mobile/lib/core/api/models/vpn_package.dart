class VpnPackage {
  const VpnPackage({
    required this.id,
    required this.name,
    required this.priceEgp,
    required this.durationDays,
    required this.trafficQuotaGb,
    required this.concurrentConnectionLimit,
    this.description,
    this.profileSni,
    this.profileSecurity,
  });

  factory VpnPackage.fromJson(Map<String, dynamic> json) {
    return VpnPackage(
      id: json['id'] as int,
      name: json['name'] as String,
      description: json['description'] as String?,
      trafficQuotaGb: json['traffic_quota_gb'] as int,
      durationDays: json['duration_days'] as int,
      concurrentConnectionLimit: json['concurrent_connection_limit'] as int,
      priceEgp: json['price_egp'] as int,
      profileSni: json['profile_sni'] as String?,
      profileSecurity: json['profile_security'] as String?,
    );
  }

  final int id;
  final String name;
  final String? description;
  final int trafficQuotaGb;
  final int durationDays;
  final int concurrentConnectionLimit;
  final int priceEgp;
  final String? profileSni;
  final String? profileSecurity;
}