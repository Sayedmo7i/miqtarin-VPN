class WalletSnapshot {
  const WalletSnapshot({
    required this.balanceEgp,
    required this.currency,
  });

  factory WalletSnapshot.fromJson(Map<String, dynamic> json) {
    return WalletSnapshot(
      balanceEgp: json['balance_egp'] as int,
      currency: json['currency'] as String? ?? 'EGP',
    );
  }

  final int balanceEgp;
  final String currency;
}