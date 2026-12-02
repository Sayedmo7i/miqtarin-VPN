import 'package:flutter_test/flutter_test.dart';
import 'package:muqtaren_vpn/core/config/api_config.dart';

void main() {
  test('production App Host base URL is the live vpn.api host with /api', () {
    expect(
      ApiConfig.productionBaseUrl,
      'https://vpn.api.muqtaren.com/api',
    );
    expect(ApiConfig.productionBaseUrl.endsWith('/api'), isTrue);
    expect(ApiConfig.productionBaseUrl.endsWith('/'), isFalse);
  });

  test('local and emulator defaults are documented host loops', () {
    expect(ApiConfig.localBaseUrl, 'http://127.0.0.1:8000/api');
    expect(ApiConfig.androidEmulatorLocalBaseUrl, 'http://10.0.2.2:8000/api');
  });

  test('compiled baseUrl defaults to production when API_BASE_URL unset', () {
    // CI / flutter test builds without --dart-define=API_BASE_URL.
    expect(ApiConfig.baseUrl, ApiConfig.productionBaseUrl);
  });
}
