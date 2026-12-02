import 'dart:async';
import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_sing_box/flutter_sing_box.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:http/http.dart' as http;
import 'package:http/testing.dart';
import 'package:muqtaren_vpn/core/api/customer_api.dart';
import 'package:muqtaren_vpn/core/auth/auth_service.dart';
import 'package:muqtaren_vpn/core/auth/token_storage.dart';
import 'package:muqtaren_vpn/core/theme/app_theme.dart';
import 'package:muqtaren_vpn/core/theme/theme_controller.dart';
import 'package:muqtaren_vpn/core/vpn/vpn_connect_service.dart';
import 'package:muqtaren_vpn/core/vpn/vpn_engine.dart';
import 'package:muqtaren_vpn/features/auth/login_screen.dart';
import 'package:muqtaren_vpn/features/auth/register_screen.dart';
import 'package:muqtaren_vpn/features/connect/connect_screen.dart';
import 'package:muqtaren_vpn/features/entitlements/entitlements_screen.dart';
import 'package:muqtaren_vpn/features/store/store_screen.dart';
import 'package:muqtaren_vpn/features/wallet/recharge_screen.dart';
import 'package:muqtaren_vpn/l10n/app_localizations.dart';

class _TestTokenStorage extends TokenStorage {
  _TestTokenStorage(this._token);

  final String _token;

  @override
  Future<String?> readToken() async => _token;
}

class _FakeVpnEngine implements VpnEngine {
  final _controller = StreamController<ProxyState>.broadcast();

  void emit(ProxyState state) => _controller.add(state);

  @override
  Future<void> init() async {}

  @override
  Future<void> startVpn() async {}

  @override
  Future<void> stopVpn() async {}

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
  }) async => true;

  void dispose() {
    unawaited(_controller.close());
  }
}

Widget _wrapRtl(Widget child, {ThemeData? theme}) {
  return MaterialApp(
    locale: const Locale('ar', 'EG'),
    localizationsDelegates: const [
      AppLocalizations.delegate,
      GlobalMaterialLocalizations.delegate,
      GlobalWidgetsLocalizations.delegate,
      GlobalCupertinoLocalizations.delegate,
    ],
    supportedLocales: const [Locale('ar', 'EG')],
    theme: theme ?? AppTheme.light(),
    darkTheme: AppTheme.dark(),
    home: child,
  );
}

void main() {
  testWidgets('LoginScreen toggles password visibility and theme mode', (
    tester,
  ) async {
    final controller = ThemeController(ThemeMode.light);

    await tester.pumpWidget(
      ValueListenableBuilder<ThemeMode>(
        valueListenable: controller,
        builder: (context, mode, _) => MaterialApp(
          locale: const Locale('ar', 'EG'),
          localizationsDelegates: const [
            AppLocalizations.delegate,
            GlobalMaterialLocalizations.delegate,
            GlobalWidgetsLocalizations.delegate,
            GlobalCupertinoLocalizations.delegate,
          ],
          supportedLocales: const [Locale('ar', 'EG')],
          theme: AppTheme.light(),
          darkTheme: AppTheme.dark(),
          themeMode: mode,
          home: LoginScreen(
            authService: AuthService(),
            themeController: controller,
          ),
        ),
      ),
    );
    await tester.pumpAndSettle();

    expect(controller.value, ThemeMode.light);
    await tester.tap(find.byTooltip('تبديل المظهر'));
    await tester.pumpAndSettle();
    expect(controller.value, ThemeMode.dark);

    final passwordToggle = find.byTooltip('إظهار كلمة المرور');
    expect(passwordToggle, findsOneWidget);
    await tester.tap(passwordToggle);
    await tester.pumpAndSettle();
    expect(find.byTooltip('إخفاء كلمة المرور'), findsOneWidget);
  });

  testWidgets('RegisterScreen validates mismatched passwords cleanly', (
    tester,
  ) async {
    await tester.pumpWidget(
      _wrapRtl(RegisterScreen(authService: AuthService())),
    );
    await tester.pumpAndSettle();

    final fields = find.byType(TextFormField);
    await tester.enterText(fields.at(0), 'ahmad_vpn');
    await tester.enterText(fields.at(1), 'secret1234');
    await tester.enterText(fields.at(2), 'different123');
    await tester.tap(find.text('تسجيل'));
    await tester.pumpAndSettle();

    expect(find.text('كلمتا المرور غير متطابقتين'), findsOneWidget);
  });

  testWidgets('ConnectScreen renders active subscription and tunnel state', (
    tester,
  ) async {
    final client = MockClient((request) async {
      if (request.url.path.endsWith('/entitlements')) {
        return http.Response(
          jsonEncode({
            'data': [
              {
                'id': 1,
                'package_id': 2,
                'package_name': 'Starter EG',
                'status': 'active',
                'starts_at': '2026-12-01',
                'ends_at': '2026-12-31',
                'duration_days': 30,
                'traffic_quota_gb': 50,
                'traffic_used_gb': 12.5,
                'traffic_exhausted': false,
              },
            ],
          }),
          200,
          headers: {'content-type': 'application/json'},
        );
      }
      return http.Response('{}', 404);
    });

    final api = CustomerApi(
      client: client,
      tokenStorage: _TestTokenStorage('tok'),
    );
    final engine = _FakeVpnEngine();
    final connectService = VpnConnectService(customerApi: api, engine: engine);

    await tester.pumpWidget(
      _wrapRtl(Scaffold(body: ConnectScreen(connectService: connectService))),
    );
    await tester.pumpAndSettle();

    expect(find.text('Starter EG'), findsOneWidget);
    expect(find.text('12.5 من 50 جيجا'), findsOneWidget);
    expect(find.text('غير متصل'), findsOneWidget);

    engine.emit(ProxyState.started);
    await tester.pumpAndSettle();
    expect(find.text('متصل'), findsOneWidget);
    expect(find.text('قطع الاتصال'), findsOneWidget);

    engine.dispose();
  });

  testWidgets('StoreScreen and EntitlementsScreen render cleanly in Dark Mode', (
    tester,
  ) async {
    final client = MockClient((request) async {
      if (request.url.path.endsWith('/packages')) {
        return http.Response(
          jsonEncode({
            'data': [
              {
                'id': 1,
                'name': 'Cairo Pro',
                'description': 'سريع ومستقر',
                'traffic_quota_gb': 100,
                'duration_days': 30,
                'concurrent_connection_limit': 3,
                'price_egp': 150,
                'profile_security': 'reality',
              },
            ],
          }),
          200,
          headers: {'content-type': 'application/json'},
        );
      }
      if (request.url.path.endsWith('/entitlements')) {
        return http.Response(
          jsonEncode({
            'data': [
              {
                'id': 1,
                'package_id': 1,
                'package_name': 'Cairo Pro',
                'status': 'active',
                'ends_at': '2026-12-31',
                'duration_days': 30,
                'traffic_quota_gb': 100,
                'traffic_used_gb': 25,
                'traffic_exhausted': false,
              },
              {
                'id': 2,
                'package_id': 1,
                'package_name': 'Cairo Pro',
                'status': 'queued',
                'duration_days': 30,
                'traffic_quota_gb': 100,
                'traffic_used_gb': 0,
                'traffic_exhausted': false,
                'queue_position': 1,
              },
            ],
          }),
          200,
          headers: {'content-type': 'application/json'},
        );
      }
      return http.Response('{}', 404);
    });

    final api = CustomerApi(
      client: client,
      tokenStorage: _TestTokenStorage('tok'),
    );

    await tester.pumpWidget(
      _wrapRtl(
        Scaffold(body: StoreScreen(customerApi: api)),
        theme: AppTheme.dark(),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('Cairo Pro'), findsOneWidget);
    expect(find.text('REALITY'), findsOneWidget);

    await tester.pumpWidget(
      _wrapRtl(
        Scaffold(body: EntitlementsScreen(customerApi: api)),
        theme: AppTheme.dark(),
      ),
    );
    await tester.pumpAndSettle();
    expect(find.text('اشتراك نشط'), findsOneWidget);
    expect(find.text('في الانتظار'), findsOneWidget);
    expect(find.text('25.0 من 100 جيجا'), findsOneWidget);
  });

  testWidgets('RechargeScreen switches gateway and fills preset amount chips', (
    tester,
  ) async {
    final api = CustomerApi(
      client: MockClient((_) async => http.Response('{}', 404)),
      tokenStorage: _TestTokenStorage('tok'),
    );

    await tester.pumpWidget(_wrapRtl(RechargeScreen(customerApi: api)));
    await tester.pumpAndSettle();

    expect(find.text('vodafone_cash:1'), findsOneWidget);

    await tester.tap(find.text('إنستاباي'));
    await tester.pumpAndSettle();
    expect(find.text('instapay:1'), findsOneWidget);

    await tester.tap(find.text('100 ج.م'));
    await tester.pumpAndSettle();

    final amountField = tester.widget<TextFormField>(
      find.byType(TextFormField).last,
    );
    expect(amountField.controller?.text, '100');
  });
}
