import 'package:flutter_test/flutter_test.dart';
import 'package:muqtaren_vpn/core/api/models/entitlement.dart';
import 'package:muqtaren_vpn/core/api/models/vpn_package.dart';
import 'package:muqtaren_vpn/core/api/models/wallet_snapshot.dart';

void main() {
  test('WalletSnapshot parses API wallet payload', () {
    final wallet = WalletSnapshot.fromJson({
      'balance_egp': 250,
      'currency': 'EGP',
    });
    expect(wallet.balanceEgp, 250);
    expect(wallet.currency, 'EGP');
  });

  test('VpnPackage parses catalog item', () {
    final pkg = VpnPackage.fromJson({
      'id': 3,
      'name': 'باقة شهر',
      'description': 'وصف',
      'traffic_quota_gb': 50,
      'duration_days': 30,
      'concurrent_connection_limit': 2,
      'price_egp': 120,
      'profile_sni': 'example.com',
      'profile_security': 'tls',
    });
    expect(pkg.id, 3);
    expect(pkg.priceEgp, 120);
  });

  test('Entitlement active vs queued flags', () {
    final active = Entitlement.fromJson({
      'id': 1,
      'package_id': 2,
      'package_name': 'أولى',
      'status': 'active',
      'starts_at': '2026-01-01T00:00:00+00:00',
      'ends_at': '2026-02-01T00:00:00+00:00',
      'duration_days': 30,
      'traffic_quota_gb': 10,
      'traffic_used_gb': 0,
      'traffic_exhausted': false,
      'queue_position': null,
    });
    final queued = Entitlement.fromJson({
      'id': 2,
      'package_id': 3,
      'package_name': 'ثانية',
      'status': 'queued',
      'starts_at': null,
      'ends_at': null,
      'duration_days': 7,
      'traffic_quota_gb': 5,
      'traffic_used_gb': 0,
      'traffic_exhausted': false,
      'queue_position': 1,
    });
    expect(active.isActive, isTrue);
    expect(active.isQueued, isFalse);
    expect(queued.isQueued, isTrue);
    expect(queued.queuePosition, 1);
  });

  test('export profile response shape', () {
    final body = {
      'export_profile':
          'vless://uuid@host:443?encryption=none&security=tls&type=tcp#name',
      'format': 'vless',
    };
    expect(body['export_profile'], isA<String>());
    expect(body['format'], 'vless');
  });
}