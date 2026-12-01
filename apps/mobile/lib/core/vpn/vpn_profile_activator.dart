import 'dart:convert';

import 'package:flutter_sing_box/flutter_sing_box.dart';

/// Builds sing-box config from the API VLESS export and persists it for the native core.
class VpnProfileActivator {
  /// Parses a VLESS sharing URI (GET /api/export-profile) into a [SingBox] config.
  ///
  /// The plugin's [SingBoxConfigProvider] treats a bare `vless://` line as YAML;
  /// wrapping as a one-line Base64 subscription is the supported single-node path.
  static Future<SingBox> parseVlessExport(String vlessUri) {
    final normalized = vlessUri.trim();
    if (!normalized.toLowerCase().startsWith('vless://')) {
      throw FormatException('رابط التصدير ليس VLESS صالحًا');
    }
    final payload = base64Encode(utf8.encode(normalized));
    final outbounds = Base64Provider.provide(payload);
    if (outbounds.isEmpty) {
      throw FormatException('رابط التصدير ليس VLESS صالحًا');
    }
    const groupTag = 'MUQTAREN';
    final nodeTags = outbounds.map((o) => o.tag).toList();
    final outboundMaps = outbounds.map((o) => o.toJson()).toList();
    // sing-box rejects selector/urltest groups with only one member; keep direct as fallback.
    final selectorMembers = nodeTags.length >= 2
        ? nodeTags
        : <String>[nodeTags.first, OutboundType.direct];
    return SingBoxConfigProvider.provide({
      'outbounds': [
        {
          'type': 'selector',
          'tag': groupTag,
          'outbounds': selectorMembers,
          'default': nodeTags.first,
        },
        ...outboundMaps,
        DirectOutbound(tag: OutboundType.direct).toJson(),
      ],
      'route': {'final': groupTag},
    });
  }

  /// Writes [config] to the path contract expected by flutter_sing_box on disk/MMKV.
  static Future<void> persistActiveProfile(
    SingBox config, {
    required String profileName,
  }) async {
    final storage = CoreStorage();
    final dir = await storage.getStorageDirectory();
    storage.setUsingConfig(dir.path);
    storage.setSelectedProfileName(profileName);
    final file = await storage.getUsingConfig();
    await file.writeAsString(jsonEncode(config.toJson()));
  }
}