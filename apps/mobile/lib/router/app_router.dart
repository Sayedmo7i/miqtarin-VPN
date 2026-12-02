import 'package:go_router/go_router.dart';

import '../core/api/customer_api.dart';
import '../core/auth/auth_service.dart';
import '../core/theme/theme_controller.dart';
import '../core/vpn/vpn_connect_service.dart';
import '../features/auth/login_screen.dart';
import '../features/auth/register_screen.dart';
import '../features/connect/connect_screen.dart';
import '../features/customer/customer_shell.dart';
import '../features/entitlements/entitlements_screen.dart';
import '../features/store/store_screen.dart';
import '../features/wallet/recharge_screen.dart';
import '../features/wallet/wallet_screen.dart';

class AppRouter {
  AppRouter({
    required this.authService,
    required this.customerApi,
    required this.connectService,
    this.themeController,
  }) : router = GoRouter(
          initialLocation: '/login',
          refreshListenable: authService,
          redirect: (context, state) async {
            final loggingIn = state.matchedLocation == '/login' ||
                state.matchedLocation == '/register';
            final hasSession = await authService.hasStoredSession();
            if (!hasSession) {
              return loggingIn ? null : '/login';
            }
            if (loggingIn) {
              return '/home/connect';
            }
            if (state.matchedLocation == '/home') {
              return '/home/connect';
            }
            return null;
          },
          routes: [
            GoRoute(
              path: '/login',
              builder: (context, state) => LoginScreen(
                authService: authService,
                themeController: themeController,
              ),
            ),
            GoRoute(
              path: '/register',
              builder: (context, state) => RegisterScreen(
                authService: authService,
                themeController: themeController,
              ),
            ),
            GoRoute(
              path: '/home/recharge',
              builder: (context, state) =>
                  RechargeScreen(customerApi: customerApi),
            ),
            StatefulShellRoute.indexedStack(
              builder: (context, state, navigationShell) => CustomerShell(
                navigationShell: navigationShell,
                authService: authService,
                themeController: themeController,
              ),
              branches: [
                StatefulShellBranch(
                  routes: [
                    GoRoute(
                      path: '/home/connect',
                      builder: (context, state) =>
                          ConnectScreen(connectService: connectService),
                    ),
                  ],
                ),
                StatefulShellBranch(
                  routes: [
                    GoRoute(
                      path: '/home/wallet',
                      builder: (context, state) =>
                          WalletScreen(customerApi: customerApi),
                    ),
                  ],
                ),
                StatefulShellBranch(
                  routes: [
                    GoRoute(
                      path: '/home/store',
                      builder: (context, state) =>
                          StoreScreen(customerApi: customerApi),
                    ),
                  ],
                ),
                StatefulShellBranch(
                  routes: [
                    GoRoute(
                      path: '/home/entitlements',
                      builder: (context, state) =>
                          EntitlementsScreen(customerApi: customerApi),
                    ),
                  ],
                ),
              ],
            ),
          ],
        );

  final AuthService authService;
  final CustomerApi customerApi;
  final VpnConnectService connectService;
  final ThemeController? themeController;
  final GoRouter router;
}