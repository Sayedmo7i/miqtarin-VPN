/// API base URL without trailing slash, including `/api` prefix.
///
/// Override at build/run time (does not change iOS/Windows project files):
/// ```bash
/// flutter run --dart-define=API_BASE_URL=http://10.0.2.2:8000/api
/// ```
///
/// Defaults to the live App Host so Android E2E against production works without
/// extra flags. Local Laravel: pass [localBaseUrl] or [androidEmulatorLocalBaseUrl].
abstract final class ApiConfig {
  /// Live App Host (issue #21 deploy): https://vpn.api.muqtaren.com
  static const String productionBaseUrl = 'https://vpn.api.muqtaren.com/api';

  /// Host machine Laravel when running Flutter on the same OS (`php artisan serve`).
  static const String localBaseUrl = 'http://127.0.0.1:8000/api';

  /// Host machine Laravel from the Android emulator loopback alias.
  static const String androidEmulatorLocalBaseUrl = 'http://10.0.2.2:8000/api';

  static const String baseUrl = String.fromEnvironment(
    'API_BASE_URL',
    defaultValue: productionBaseUrl,
  );
}
