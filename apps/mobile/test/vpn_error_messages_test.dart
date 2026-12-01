import 'package:flutter_test/flutter_test.dart';
import 'package:muqtaren_vpn/core/vpn/vpn_error_messages.dart';

void main() {
  test('maps VPN permission denial', () {
    expect(
      VpnErrorMessages.fromProxyStopMessage('android: missing vpn permission'),
      VpnErrorMessages.vpnPermissionDenied,
    );
  });

  test('maps Windows helper missing', () {
    expect(
      VpnErrorMessages.fromProxyStopMessage('Helper config not found'),
      VpnErrorMessages.windowsServiceFailed,
    );
  });
}