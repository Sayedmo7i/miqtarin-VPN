import 'package:flutter/services.dart';

/// Maps plugin / platform errors to Egyptian Arabic user-facing text.
class VpnErrorMessages {
  static const noActiveEntitlement = 'لا يوجد اشتراك نشط للاتصال';
  static const profileLoadFailed = 'تعذّر تحميل ملف الاتصال من الخادم';
  static const profileParseFailed = 'ملف الاتصال غير صالح';
  static const vpnPermissionDenied = 'لم تُمنح صلاحية VPN — فعّلها من إعدادات أندرويد';
  static const windowsServiceFailed =
      'تعذّر تثبيت خدمة VPN على ويندوز (قد تحتاج موافقة مسؤول)';
  static const genericConnectFailed = 'فشل الاتصال، حاول مرة أخرى';
  static const genericDisconnectFailed = 'فشل قطع الاتصال';

  static String fromPlatformException(PlatformException e) {
    switch (e.code) {
      case 'VPN_PERMISSION_DENIED':
        return vpnPermissionDenied;
      case 'VPN_ERROR':
        return e.message?.trim().isNotEmpty == true
            ? 'فشل الاتصال: ${e.message}'
            : genericConnectFailed;
      case 'NO_ACTIVITY':
        return 'تعذّر بدء VPN من هذه الشاشة';
      default:
        return genericConnectFailed;
    }
  }

  static String fromProxyStopMessage(String? errMessage) {
    if (errMessage == null || errMessage.trim().isEmpty) {
      return genericConnectFailed;
    }
    final lower = errMessage.toLowerCase();
    if (lower.contains('permission') || lower.contains('vpn')) {
      return vpnPermissionDenied;
    }
    if (lower.contains('helper config not found') ||
        lower.contains('not installed')) {
      return windowsServiceFailed;
    }
    return 'فشل الاتصال: $errMessage';
  }
}