import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:muqtaren_vpn/l10n/app_localizations.dart';

import 'package:muqtaren_vpn/core/api/customer_api.dart';
import 'package:muqtaren_vpn/core/auth/token_storage.dart';
import 'package:muqtaren_vpn/core/theme/app_theme.dart';
import 'package:muqtaren_vpn/features/wallet/wallet_screen.dart';

class _MemoryTokenStorage extends TokenStorage {
  _MemoryTokenStorage(this._token);

  String _token;

  @override
  Future<String?> readToken() async => _token;

  @override
  Future<void> writeToken(String token) async => _token = token;

  @override
  Future<void> clearToken() async => _token = '';
}

void main() {
  testWidgets('Wallet screen shows balance from GET /wallet', (tester) async {
    final client = MockClient((request) async {
      if (request.url.path.contains('wallet')) {
        return http.Response(
          jsonEncode({
            'wallet': {'balance_egp': 500, 'currency': 'EGP'},
          }),
          200,
          headers: {'content-type': 'application/json'},
        );
      }
      return http.Response('not found', 404);
    });

    final api = CustomerApi(
      client: client,
      tokenStorage: _MemoryTokenStorage('test-token'),
    );

    await tester.pumpWidget(
      MaterialApp(
        locale: const Locale('ar', 'EG'),
        localizationsDelegates: const [
          AppLocalizations.delegate,
          GlobalMaterialLocalizations.delegate,
          GlobalWidgetsLocalizations.delegate,
          GlobalCupertinoLocalizations.delegate,
        ],
        supportedLocales: const [Locale('ar', 'EG')],
        theme: AppTheme.light(),
        home: WalletScreen(customerApi: api),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('رصيد المحفظة'), findsOneWidget);
    expect(find.textContaining('EGP'), findsOneWidget);
    expect(find.text('شحن الرصيد'), findsOneWidget);
    expect(find.text('ملخص الحركات'), findsOneWidget);
  });
}