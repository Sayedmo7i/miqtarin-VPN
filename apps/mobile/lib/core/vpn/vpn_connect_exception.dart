class VpnConnectException implements Exception {
  VpnConnectException(this.message);

  final String message;

  @override
  String toString() => message;
}