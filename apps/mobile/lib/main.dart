import 'dart:io' show Platform;

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_sing_box/flutter_sing_box.dart';
import 'package:muqtaren_vpn/l10n/app_localizations.dart';

import 'core/api/customer_api.dart';
import 'core/auth/auth_service.dart';
import 'core/auth/token_storage.dart';
import 'core/theme/app_theme.dart';
import 'core/theme/theme_controller.dart';
import 'core/vpn/vpn_connect_service.dart';
import 'router/app_router.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  if (!kIsWeb && (Platform.isAndroid || Platform.isWindows)) {
    await FlutterSingBox().init();
  }
  final tokenStorage = TokenStorage();
  final authService = AuthService(tokenStorage: tokenStorage);
  final customerApi = CustomerApi(tokenStorage: tokenStorage);
  final connectService = VpnConnectService(customerApi: customerApi);
  final themeController = ThemeController();
  final appRouter = AppRouter(
    authService: authService,
    customerApi: customerApi,
    connectService: connectService,
    themeController: themeController,
  );
  runApp(
    MuqtarenVpnApp(
      routerConfig: appRouter.router,
      themeController: themeController,
    ),
  );
}

class MuqtarenVpnApp extends StatelessWidget {
  const MuqtarenVpnApp({
    super.key,
    required this.routerConfig,
    this.themeController,
  });

  final RouterConfig<Object> routerConfig;
  final ThemeController? themeController;

  @override
  Widget build(BuildContext context) {
    final controller = themeController;
    if (controller == null) {
      return _buildApp(ThemeMode.system);
    }
    return ValueListenableBuilder<ThemeMode>(
      valueListenable: controller,
      builder: (context, mode, _) => _buildApp(mode),
    );
  }

  Widget _buildApp(ThemeMode mode) {
    return MaterialApp.router(
      onGenerateTitle: (context) => AppLocalizations.of(context)!.appTitle,
      debugShowCheckedModeBanner: false,
      locale: const Locale('ar', 'EG'),
      supportedLocales: const [Locale('ar', 'EG')],
      localizationsDelegates: const [
        AppLocalizations.delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
      ],
      theme: AppTheme.light(),
      darkTheme: AppTheme.dark(),
      themeMode: mode,
      routerConfig: routerConfig,
    );
  }
}