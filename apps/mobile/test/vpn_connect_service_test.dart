import 'dart:async';
import 'dart:io';

import 'package:flutter_sing_box/flutter_sing_box.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:path_provider_platform_interface/path_provider_platform_interface.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:muqtaren_vpn/core/api/customer_api.dart';
import 'package:muqtaren_vpn/core/auth/token_storage.dart';
import 'package:muqtaren_vpn/core/vpn/vpn_connect_exception.dart';
import 'package:muqtaren_vpn/core/vpn/vpn_connect_service.dart';
import 'package:muqtaren_vpn/core/vpn/vpn_engine.dart';
import 'package:muqtaren_vpn/core/vpn/vpn_error_messages.dart';

class _FakePathProvider extends PathProviderPlatform {
  @override
  Future<String?> getApplicationDocumentsPath() async =>
      Directory.systemTemp.createTempSync('muqtaren_vpn_test_').path;

  @override
  Future<String?> getApplicationSupportPath() async =>
      Directory.systemTemp.createTempSync('muqtaren_vpn_test_').path;
}

class _MemoryTokenStorage extends TokenStorage {
  _MemoryTokenStorage(this._token);
  final String _token;
  @override
  Future<String?> readToken() async => _token;
}

class _FakeVpnEngine implements VpnEngine {
  int initCount = 0;
  int startCount = 0;
  int stopCount = 0;
  bool installCalled = false;

  final _controller = StreamController<ProxyState>.broadcast();

  @override
  Future<void> init() async => initCount++;

  @override
  Future<void> startVpn() async => startCount++;

  @override
  Future<void> stopVpn() async => stopCount++;

  @override
  Stream<ProxyState> get proxyStateStream => _controller.stream;

  @override
  Future<WindowsServiceStatus> queryServiceStatus() async =>
      WindowsServiceStatus.notInstalled;

  @override
  Future<bool> installService({
    required String serviceName,
    required String displayName,
    required String description,
  }) async {
    installCalled = true;
    return true;
  }
}

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();
  PathProviderPlatform.instance = _FakePathProvider();
  CoreStorage.mockInit();

  test('activateActiveEntitlementProfile fetches export-profile', () async {
    const vless =
        'vless://uuid@host:443?encryption=none&security=tls&type=tcp#باقة';
    final client = MockClient((request) async {
      if (request.url.path.endsWith('export-profile')) {
        return http.Response(
          '{"export_profile":"$vless","format":"vless"}',
          200,
          headers: {'content-type': 'application/json'},
        );
      }
      return http.Response('{}', 404);
    });
    final api = CustomerApi(
      client: client,
      tokenStorage: _MemoryTokenStorage('tok'),
    );
    final engine = _FakeVpnEngine();
    final service = VpnConnectService(customerApi: api, engine: engine);

    await service.activateActiveEntitlementProfile();
    expect(engine.initCount, 0);
  });

  test('404 export maps to no active entitlement Arabic', () async {
    final client = MockClient((request) async {
      return http.Response(
        '{"message":"No active entitlement."}',
        404,
        headers: {'content-type': 'application/json'},
      );
    });
    final api = CustomerApi(
      client: client,
      tokenStorage: _MemoryTokenStorage('tok'),
    );
    final service = VpnConnectService(customerApi: api, engine: _FakeVpnEngine());

    expect(
      () => service.activateActiveEntitlementProfile(),
      throwsA(
        isA<VpnConnectException>().having(
          (e) => e.message,
          'message',
          VpnErrorMessages.noActiveEntitlement,
        ),
      ),
    );
  });
}