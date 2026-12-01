import 'dart:async';
import 'dart:io' show Platform;

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_sing_box/flutter_sing_box.dart';
import 'package:muqtaren_vpn/l10n/app_localizations.dart';

import '../../core/theme/mq_colors.dart';
import '../../core/vpn/vpn_connect_exception.dart';
import '../../core/vpn/vpn_connect_service.dart';
import '../../core/vpn/vpn_error_messages.dart';

class ConnectScreen extends StatefulWidget {
  const ConnectScreen({super.key, required this.connectService});

  final VpnConnectService connectService;

  @override
  State<ConnectScreen> createState() => _ConnectScreenState();
}

class _ConnectScreenState extends State<ConnectScreen> {
  ProxyState _proxyState = ProxyState.stopped;
  StreamSubscription<ProxyState>? _proxySub;
  String? _bannerError;
  bool _busy = false;

  bool get _isSupportedPlatform {
    if (kIsWeb) return false;
    return Platform.isAndroid || Platform.isWindows;
  }

  @override
  void initState() {
    super.initState();
    _proxySub = widget.connectService.engine.proxyStateStream.listen(_onProxyState);
  }

  @override
  void dispose() {
    unawaited(_proxySub?.cancel());
    super.dispose();
  }

  void _onProxyState(ProxyState state) {
    if (!mounted) return;
    setState(() {
      _proxyState = state;
      if (state is ProxyStopped && state.errMessage != null) {
        _bannerError = VpnErrorMessages.fromProxyStopMessage(state.errMessage);
      }
      if (state is ProxyStarted) {
        _bannerError = null;
      }
    });
  }

  bool get _isConnected =>
      _proxyState == ProxyState.started || _proxyState == ProxyState.starting;

  Future<void> _toggle() async {
    final l10n = AppLocalizations.of(context)!;
    if (!_isSupportedPlatform) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(l10n.connectUnsupportedPlatform)),
      );
      return;
    }

    setState(() {
      _busy = true;
      _bannerError = null;
    });

    try {
      if (_isConnected) {
        await widget.connectService.disconnect();
      } else {
        await widget.connectService.connect();
      }
    } on VpnConnectException catch (e) {
      if (!mounted) return;
      setState(() => _bannerError = e.message);
    } catch (_) {
      if (!mounted) return;
      setState(() => _bannerError = VpnErrorMessages.genericConnectFailed);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    final isDark = Theme.of(context).brightness == Brightness.dark;

    final statusLabel = switch (_proxyState) {
      ProxyStarting() => l10n.connectStatusConnecting,
      ProxyStarted() => l10n.connectStatusConnected,
      ProxyStopping() => l10n.connectStatusDisconnecting,
      ProxyStopped() => l10n.connectStatusDisconnected,
    };

    final statusColor = switch (_proxyState) {
      ProxyStarted() => MqColors.emerald,
      ProxyStarting() || ProxyStopping() => MqColors.gold,
      ProxyStopped() => isDark ? MqColors.steel : MqColors.textMuted,
    };

    return Center(
      child: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 420),
          child: Card(
            child: Padding(
              padding: const EdgeInsets.all(24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                mainAxisSize: MainAxisSize.min,
                children: [
                  Text(
                    l10n.connectTitle,
                    style: Theme.of(context).textTheme.headlineSmall?.copyWith(
                          fontWeight: FontWeight.w800,
                        ),
                  ),
                  const SizedBox(height: 8),
                  Text(
                    l10n.connectSubtitle,
                    style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                          color: isDark ? MqColors.steel : MqColors.textMuted,
                        ),
                  ),
                  const SizedBox(height: 24),
                  Row(
                    children: [
                      Container(
                        width: 12,
                        height: 12,
                        decoration: BoxDecoration(
                          color: statusColor,
                          shape: BoxShape.circle,
                        ),
                      ),
                      const SizedBox(width: 10),
                      Text(
                        statusLabel,
                        style: Theme.of(context).textTheme.titleMedium?.copyWith(
                              fontWeight: FontWeight.w700,
                              color: statusColor,
                            ),
                      ),
                    ],
                  ),
                  if (_bannerError != null) ...[
                    const SizedBox(height: 16),
                    Text(
                      _bannerError!,
                      style: TextStyle(color: Theme.of(context).colorScheme.error),
                      textAlign: TextAlign.center,
                    ),
                  ],
                  const SizedBox(height: 24),
                  FilledButton.icon(
                    onPressed: _busy ? null : _toggle,
                    icon: _busy
                        ? const SizedBox(
                            width: 20,
                            height: 20,
                            child: CircularProgressIndicator(strokeWidth: 2),
                          )
                        : Icon(_isConnected ? Icons.power_settings_new : Icons.shield_outlined),
                    label: Text(_isConnected ? l10n.disconnectAction : l10n.connectAction),
                  ),
                  if (!_isSupportedPlatform) ...[
                    const SizedBox(height: 16),
                    Text(
                      l10n.connectUnsupportedPlatform,
                      textAlign: TextAlign.center,
                      style: Theme.of(context).textTheme.bodySmall,
                    ),
                  ],
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}