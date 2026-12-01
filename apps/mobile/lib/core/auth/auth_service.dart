import 'dart:convert';

import 'package:flutter/foundation.dart';
import 'package:http/http.dart' as http;

import '../config/api_config.dart';
import 'token_storage.dart';

class AuthUser {
  const AuthUser({required this.id, required this.username});

  factory AuthUser.fromJson(Map<String, dynamic> json) {
    return AuthUser(
      id: json['id'] as int,
      username: json['username'] as String,
    );
  }

  final int id;
  final String username;
}

class AuthException implements Exception {
  AuthException(this.message, {this.fieldErrors});

  final String message;
  final Map<String, List<String>>? fieldErrors;

  @override
  String toString() => message;
}

class AuthService extends ChangeNotifier {
  AuthService({http.Client? client, TokenStorage? tokenStorage})
      : _client = client ?? http.Client(),
        _tokenStorage = tokenStorage ?? TokenStorage();

  final http.Client _client;
  final TokenStorage _tokenStorage;

  Uri _uri(String path) => Uri.parse('${ApiConfig.baseUrl}$path');

  Future<AuthUser> login({
    required String username,
    required String password,
  }) async {
    final response = await _client.post(
      _uri('/login'),
      headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
      body: jsonEncode({'username': username, 'password': password}),
    );

    if (response.statusCode == 200) {
      final body = jsonDecode(response.body) as Map<String, dynamic>;
      final token = body['token'] as String;
      await _tokenStorage.writeToken(token);
      final user = AuthUser.fromJson(body['user'] as Map<String, dynamic>);
      notifyListeners();
      return user;
    }

    throw _parseError(response);
  }

  Future<AuthUser> register({
    required String username,
    required String password,
    required String passwordConfirmation,
  }) async {
    final response = await _client.post(
      _uri('/register'),
      headers: {'Content-Type': 'application/json', 'Accept': 'application/json'},
      body: jsonEncode({
        'username': username,
        'password': password,
        'password_confirmation': passwordConfirmation,
      }),
    );

    if (response.statusCode == 201) {
      return login(username: username, password: password);
    }

    throw _parseError(response);
  }

  Future<bool> hasStoredSession() async {
    final token = await _tokenStorage.readToken();
    return token != null && token.isNotEmpty;
  }

  Future<AuthUser?> currentUser() async {
    final token = await _tokenStorage.readToken();
    if (token == null || token.isEmpty) {
      return null;
    }

    final response = await _client.get(
      _uri('/me'),
      headers: {
        'Accept': 'application/json',
        'Authorization': 'Bearer $token',
      },
    );

    if (response.statusCode == 200) {
      final body = jsonDecode(response.body) as Map<String, dynamic>;
      return AuthUser.fromJson(body['user'] as Map<String, dynamic>);
    }

    if (response.statusCode == 401) {
      await _tokenStorage.clearToken();
    }

    return null;
  }

  Future<void> logout() async {
    final token = await _tokenStorage.readToken();
    if (token != null) {
      await _client.post(
        _uri('/logout'),
        headers: {
          'Accept': 'application/json',
          'Authorization': 'Bearer $token',
        },
      );
    }
    await _tokenStorage.clearToken();
    notifyListeners();
  }

  AuthException _parseError(http.Response response) {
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
        return AuthException(first ?? 'طلب غير صالح', fieldErrors: fieldErrors);
      }
      final message = body['message'];
      if (message is String) {
        return AuthException(message);
      }
    } catch (_) {
      // fall through
    }
    return AuthException('حدث خطأ (${response.statusCode})');
  }
}