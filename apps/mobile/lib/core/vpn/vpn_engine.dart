import 'package:flutter_sing_box/flutter_sing_box.dart';

/// Thin abstraction over [FlutterSingBox] for tests and orchestration.
abstract class VpnEngine {
  Future<void> init();
  Future<void> startVpn();
  Future<void> stopVpn();
  Stream<ProxyState> get proxyStateStream;
  Future<WindowsServiceStatus> queryServiceStatus();
  Future<bool> installService({
    required String serviceName,
    required String displayName,
    required String description,
  });
}

class SingBoxVpnEngine implements VpnEngine {
  SingBoxVpnEngine({FlutterSingBox? singBox}) : _singBox = singBox ?? FlutterSingBox();

  final FlutterSingBox _singBox;

  @override
  Future<void> init() => _singBox.init();

  @override
  Future<void> startVpn() => _singBox.startVpn();

  @override
  Future<void> stopVpn() => _singBox.stopVpn();

  @override
  Stream<ProxyState> get proxyStateStream => _singBox.proxyStateStream;

  @override
  Future<WindowsServiceStatus> queryServiceStatus() =>
      _singBox.queryServiceStatus();

  @override
  Future<bool> installService({
    required String serviceName,
    required String displayName,
    required String description,
  }) =>
      _singBox.installService(
        serviceName: serviceName,
        displayName: displayName,
        description: description,
      );
}