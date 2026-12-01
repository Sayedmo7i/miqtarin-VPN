import 'dart:io' show Platform;

import 'package:flutter/foundation.dart';
import 'package:flutter/services.dart';
import 'package:flutter_sing_box/flutter_sing_box.dart';

import '../api/api_exception.dart';
import '../api/customer_api.dart';
import 'vpn_connect_exception.dart';
import 'vpn_engine.dart';
import 'vpn_error_messages.dart';
import 'vpn_profile_activator.dart';

/// Connect / disconnect using the Active Entitlement profile (GET /api/export-profile).
class VpnConnectService {
  VpnConnectService({
    required CustomerApi customerApi,
    VpnEngine? engine,
  })  : _customerApi = customerApi,
        _engine = engine ?? SingBoxVpnEngine();

  final CustomerApi _customerApi;
  final VpnEngine _engine;

  VpnEngine get engine => _engine;

  /// Loads export profile, builds sing-box config, and persists it for the tunnel core.
  Future<void> activateActiveEntitlementProfile() async {
    final String vlessUri;
    try {
      vlessUri = await _customerApi.fetchExportProfile();
    } on ApiException catch (e) {
      if (e.statusCode == 404) {
        throw VpnConnectException(VpnErrorMessages.noActiveEntitlement);
      }
      throw VpnConnectException(
        e.message.isNotEmpty ? e.message : VpnErrorMessages.profileLoadFailed,
      );
    } catch (_) {
      throw VpnConnectException(VpnErrorMessages.profileLoadFailed);
    }

    try {
      final config = await VpnProfileActivator.parseVlessExport(vlessUri);
      final name = _profileNameFromVless(vlessUri);
      await VpnProfileActivator.persistActiveProfile(config, profileName: name);
    } on FormatException {
      throw VpnConnectException(VpnErrorMessages.profileParseFailed);
    } catch (_) {
      throw VpnConnectException(VpnErrorMessages.profileParseFailed);
    }
  }

  Future<void> connect() async {
    if (!kIsWeb && (Platform.isAndroid || Platform.isWindows)) {
      await _engine.init();
    }

    await activateActiveEntitlementProfile();

    if (!kIsWeb && Platform.isWindows) {
      await _ensureWindowsService();
    }

    try {
      await _engine.startVpn();
    } on PlatformException catch (e) {
      throw VpnConnectException(VpnErrorMessages.fromPlatformException(e));
    }
  }

  Future<void> disconnect() async {
    try {
      await _engine.stopVpn();
    } on PlatformException {
      throw VpnConnectException(VpnErrorMessages.genericDisconnectFailed);
    }
  }

  Future<void> _ensureWindowsService() async {
    final status = await _engine.queryServiceStatus();
    if (status == WindowsServiceStatus.running ||
        status == WindowsServiceStatus.stopped) {
      return;
    }
    final installed = await _engine.installService(
      serviceName: 'muqtaren_vpn_service',
      displayName: 'MUQTAREN VPN',
      description: 'MUQTAREN VPN — sing-box tunnel service',
    );
    if (!installed) {
      throw VpnConnectException(VpnErrorMessages.windowsServiceFailed);
    }
  }

  static String _profileNameFromVless(String vlessUri) {
    final uri = Uri.tryParse(vlessUri.trim());
    if (uri == null) return 'MUQTAREN';
    final fragment = Uri.decodeComponent(uri.fragment);
    return fragment.isNotEmpty ? fragment : 'MUQTAREN';
  }
}