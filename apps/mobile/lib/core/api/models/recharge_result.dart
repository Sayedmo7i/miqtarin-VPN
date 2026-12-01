class RechargeRequestSnapshot {
  const RechargeRequestSnapshot({
    required this.id,
    required this.amountEgp,
    required this.transferName,
    required this.gatewayCode,
    required this.status,
    this.paymentIntentId,
    this.processedAt,
    this.createdAt,
  });

  factory RechargeRequestSnapshot.fromJson(Map<String, dynamic> json) {
    return RechargeRequestSnapshot(
      id: json['id'] as int,
      amountEgp: json['amount_egp'] as int,
      transferName: json['transfer_name'] as String,
      gatewayCode: json['gateway_code'] as String,
      status: json['status'] as String,
      paymentIntentId: json['payment_intent_id'] as String?,
      processedAt: json['processed_at'] as String?,
      createdAt: json['created_at'] as String?,
    );
  }

  final int id;
  final int amountEgp;
  final String transferName;
  final String gatewayCode;
  final String status;
  final String? paymentIntentId;
  final String? processedAt;
  final String? createdAt;
}

class RechargeResult {
  const RechargeResult({
    required this.recharge,
    required this.autoApproved,
  });

  factory RechargeResult.fromJson(Map<String, dynamic> json) {
    return RechargeResult(
      recharge: RechargeRequestSnapshot.fromJson(
        json['recharge'] as Map<String, dynamic>,
      ),
      autoApproved: json['auto_approved'] as bool? ?? false,
    );
  }

  final RechargeRequestSnapshot recharge;
  final bool autoApproved;
}