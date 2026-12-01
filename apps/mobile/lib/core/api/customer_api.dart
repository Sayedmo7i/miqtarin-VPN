import 'dart:convert';

import 'package:http/http.dart' as http;

import '../auth/token_storage.dart';
import '../config/api_config.dart';
import 'api_exception.dart';
import 'models/entitlement.dart';
import 'models/recharge_result.dart';
import 'models/vpn_package.dart';
import 'models/wallet_snapshot.dart';

class CustomerApi {
  CustomerApi({http.Client? client, TokenStorage? tokenStorage})
      : _client = client ?? http.Client(),
        _tokenStorage = tokenStorage ?? TokenStorage();

  final http.Client _client;
  final TokenStorage _tokenStorage;

  Uri _uri(String path) => Uri.parse('${ApiConfig.baseUrl}$path');

  Future<Map<String, String>> _authHeaders() async {
    final token = await _tokenStorage.readToken();
    if (token == null || token.isEmpty) {
      throw ApiException('جلسة منتهية، سجّل الدخول مرة أخرى', statusCode: 401);
    }
    return {
      'Accept': 'application/json',
      'Content-Type': 'application/json',
      'Authorization': 'Bearer $token',
    };
  }

  Future<WalletSnapshot> fetchWallet() async {
    final response = await _client.get(
      _uri('/wallet'),
      headers: await _authHeaders(),
    );
    if (response.statusCode == 200) {
      final body = jsonDecode(response.body) as Map<String, dynamic>;
      return WalletSnapshot.fromJson(body['wallet'] as Map<String, dynamic>);
    }
    throw _parseError(response);
  }

  Future<RechargeResult> createRecharge({
    required int amount,
    required String gatewayCode,
    required String senderDetail,
  }) async {
    final response = await _client.post(
      _uri('/recharges'),
      headers: await _authHeaders(),
      body: jsonEncode({
        'amount': amount,
        'gateway_code': gatewayCode,
        'sender_detail': senderDetail,
      }),
    );
    if (response.statusCode == 201) {
      return RechargeResult.fromJson(
        jsonDecode(response.body) as Map<String, dynamic>,
      );
    }
    throw _parseError(response);
  }

  Future<List<VpnPackage>> fetchPackages() async {
    final response = await _client.get(
      _uri('/packages'),
      headers: await _authHeaders(),
    );
    if (response.statusCode == 200) {
      final body = jsonDecode(response.body) as Map<String, dynamic>;
      final data = body['data'] as List<dynamic>;
      return data
          .map((e) => VpnPackage.fromJson(e as Map<String, dynamic>))
          .toList();
    }
    throw _parseError(response);
  }

  Future<Entitlement> purchasePackage(int packageId) async {
    final response = await _client.post(
      _uri('/store/purchase'),
      headers: await _authHeaders(),
      body: jsonEncode({'package_id': packageId}),
    );
    if (response.statusCode == 201) {
      final body = jsonDecode(response.body) as Map<String, dynamic>;
      return Entitlement.fromJson(body['entitlement'] as Map<String, dynamic>);
    }
    throw _parseError(response);
  }

  Future<String> fetchExportProfile() async {
    final response = await _client.get(
      _uri('/export-profile'),
      headers: await _authHeaders(),
    );
    if (response.statusCode == 200) {
      final body = jsonDecode(response.body) as Map<String, dynamic>;
      return body['export_profile'] as String;
    }
    throw _parseError(response);
  }

  Future<List<Entitlement>> fetchEntitlements() async {
    final response = await _client.get(
      _uri('/entitlements'),
      headers: await _authHeaders(),
    );
    if (response.statusCode == 200) {
      final body = jsonDecode(response.body) as Map<String, dynamic>;
      final data = body['data'] as List<dynamic>;
      return data
          .map((e) => Entitlement.fromJson(e as Map<String, dynamic>))
          .toList();
    }
    throw _parseError(response);
  }

  ApiException _parseError(http.Response response) {
    try {
      final body = jsonDecode(response.body) as Map<String, dynamic>;
      final errors = body['errors'];
      if (errors is Map<String, dynamic>) {
        final fieldErrors = errors.map(
          (key, value) => MapEntry(
            key,
            (value as List<dynamic>).map((e) => e.toString()).toList(),
          ),
        );
        final first = fieldErrors.values.expand((e) => e).firstOrNull;
        return ApiException(
          first ?? 'طلب غير صالح',
          statusCode: response.statusCode,
          fieldErrors: fieldErrors,
        );
      }
      final message = body['message'];
      if (message is String) {
        return ApiException(message, statusCode: response.statusCode);
      }
    } catch (_) {
      // fall through
    }
    return ApiException('حدث خطأ (${response.statusCode})', statusCode: response.statusCode);
  }
}