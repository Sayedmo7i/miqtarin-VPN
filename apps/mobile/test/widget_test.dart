import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:muqtaren_vpn/l10n/app_localizations.dart';

import 'package:muqtaren_vpn/core/theme/app_theme.dart';
import 'package:muqtaren_vpn/features/auth/login_screen.dart';
import 'package:muqtaren_vpn/core/auth/auth_service.dart';

void main() {
  testWidgets('Login screen renders Arabic RTL shell', (WidgetTester tester) async {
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
        home: LoginScreen(authService: AuthService()),
      ),
    );
    await tester.pumpAndSettle();

    expect(find.text('تسجيل الدخول'), findsOneWidget);
    expect(find.byType(Directionality), findsWidgets);

    final directionality = tester.widget<Directionality>(
      find.byType(Directionality).first,
    );
    expect(directionality.textDirection, TextDirection.rtl);

    final themeMinHeight = AppTheme.light()
        .filledButtonTheme
        .style
        ?.minimumSize
        ?.resolve({});
    expect(themeMinHeight?.height, AppTheme.controlMinHeight);
  });
}