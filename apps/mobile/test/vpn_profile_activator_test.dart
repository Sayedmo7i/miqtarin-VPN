import 'package:flutter_test/flutter_test.dart';
import 'package:muqtaren_vpn/core/vpn/vpn_profile_activator.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  test('parseVlessExport builds sing-box outbounds', () async {
    const vless =
        'vless://11111111-1111-4111-8111-111111111111@vpn.example.com:443?encryption=none&security=tls&type=tcp&sni=vpn.example.com#اختبار';
    final config = await VpnProfileActivator.parseVlessExport(vless);
    expect(config.outbounds.isNotEmpty, isTrue);
    expect(
      config.outbounds.any((o) => o.type == 'vless'),
      isTrue,
    );
  });

  test('rejects non-vless input', () {
    expect(
      () => VpnProfileActivator.parseVlessExport('vmess://bad'),
      throwsFormatException,
    );
  });
}