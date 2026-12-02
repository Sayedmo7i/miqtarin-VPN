import 'dart:async';
import 'dart:io' show Platform;

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter_sing_box/flutter_sing_box.dart';
import 'package:go_router/go_router.dart';
import 'package:muqtaren_vpn/l10n/app_localizations.dart';

import '../../core/api/models/entitlement.dart';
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

class _ConnectScreenState extends State<ConnectScreen>
    with SingleTickerProviderStateMixin {
  ProxyState _proxyState = ProxyState.stopped;
  StreamSubscription<ProxyState>? _proxySub;
  late final AnimationController _pulseController;
  String? _bannerError;
  bool _busy = false;
  Entitlement? _activeEntitlement;
  bool _entitlementLoaded = false;

  bool get _isSupportedPlatform {
    if (kIsWeb) return false;
    return Platform.isAndroid || Platform.isWindows;
  }

  @override
  void initState() {
    super.initState();
    _pulseController = AnimationController(
      vsync: this,
      duration: const Duration(milliseconds: 1400),
    );
    _proxySub =
        widget.connectService.engine.proxyStateStream.listen(_onProxyState);
    unawaited(_loadActiveEntitlement());
  }

  @override
  void dispose() {
    _pulseController.dispose();
    unawaited(_proxySub?.cancel());
    super.dispose();
  }

  Future<void> _loadActiveEntitlement() async {
    try {
      final list =
          await widget.connectService.customerApi.fetchEntitlements();
      if (!mounted) return;
      Entitlement? active;
      for (final item in list) {
        if (item.isActive) {
          active = item;
          break;
        }
      }
      setState(() {
        _activeEntitlement = active;
        _entitlementLoaded = true;
      });
    } catch (_) {
      if (!mounted) return;
      setState(() => _entitlementLoaded = true);
    }
  }

  void _syncPulse(ProxyState state) {
    final disableAnimations =
        mounted && MediaQuery.disableAnimationsOf(context);
    final transitioning =
        state == ProxyState.starting || state == ProxyState.stopping;
    if (transitioning && !disableAnimations) {
      if (!_pulseController.isAnimating) {
        unawaited(_pulseController.repeat(reverse: true));
      }
    } else {
      _pulseController.stop();
      _pulseController.value = 0;
    }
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
    _syncPulse(state);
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
    final errorColor = Theme.of(context).colorScheme.error;

    final statusLabel = switch (_proxyState) {
      ProxyStarting() => l10n.connectStatusConnecting,
      ProxyStarted() => l10n.connectStatusConnected,
      ProxyStopping() => l10n.connectStatusDisconnecting,
      ProxyStopped() => l10n.connectStatusDisconnected,
    };

    final statusColor = switch (_proxyState) {
      ProxyStarted() => MqColors.accentInk(isDark),
      ProxyStarting() || ProxyStopping() => MqColors.queueInk(isDark),
      ProxyStopped() => MqColors.mutedInk(isDark),
    };

    final heroRingColor = switch (_proxyState) {
      ProxyStarted() => MqColors.emerald,
      ProxyStarting() || ProxyStopping() => MqColors.gold,
      ProxyStopped() => isDark ? MqColors.elevated : MqColors.pine,
    };

    final disableAnimations = MediaQuery.disableAnimationsOf(context);

    return RefreshIndicator(
      onRefresh: _loadActiveEntitlement,
      child: SingleChildScrollView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(20),
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 440),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                if (_activeEntitlement != null)
                  _ActiveSubscriptionCard(
                    entitlement: _activeEntitlement!,
                    l10n: l10n,
                    isDark: isDark,
                  )
                else if (_entitlementLoaded)
                  _EmptySubscriptionCard(
                    l10n: l10n,
                    isDark: isDark,
                  ),
                const SizedBox(height: 16),
                Card(
                  child: Padding(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 20,
                      vertical: 28,
                    ),
                    child: Column(
                      children: [
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 14,
                            vertical: 6,
                          ),
                          decoration: BoxDecoration(
                            color: statusColor.withValues(alpha: 0.14),
                            borderRadius: BorderRadius.circular(999),
                            border: Border.all(
                              color: statusColor.withValues(alpha: 0.4),
                            ),
                          ),
                          child: Row(
                            mainAxisSize: MainAxisSize.min,
                            children: [
                              Container(
                                width: 8,
                                height: 8,
                                decoration: BoxDecoration(
                                  color: statusColor,
                                  shape: BoxShape.circle,
                                ),
                              ),
                              const SizedBox(width: 8),
                              Text(
                                statusLabel,
                                style: Theme.of(context)
                                    .textTheme
                                    .labelLarge
                                    ?.copyWith(
                                      color: statusColor,
                                      fontWeight: FontWeight.w700,
                                    ),
                              ),
                            ],
                          ),
                        ),
                        const SizedBox(height: 24),
                        Semantics(
                          button: true,
                          enabled: !_busy,
                          label: _isConnected
                              ? l10n.disconnectAction
                              : l10n.connectAction,
                          child: AnimatedBuilder(
                            animation: _pulseController,
                            builder: (context, child) {
                              final pulse = disableAnimations
                                  ? 0.0
                                  : _pulseController.value;
                              return Container(
                                width: 196,
                                height: 196,
                                padding: const EdgeInsets.all(14),
                                decoration: BoxDecoration(
                                  shape: BoxShape.circle,
                                  color: heroRingColor.withValues(
                                    alpha: 0.08 + (pulse * 0.1),
                                  ),
                                  border: Border.all(
                                    color: heroRingColor.withValues(
                                      alpha: 0.35 + (pulse * 0.35),
                                    ),
                                    width: 2,
                                  ),
                                ),
                                child: child,
                              );
                            },
                            child: Material(
                              color: _proxyState == ProxyStarted()
                                  ? MqColors.emerald
                                  : (isDark
                                      ? MqColors.elevated
                                      : MqColors.pine),
                              shape: const CircleBorder(),
                              child: InkWell(
                                customBorder: const CircleBorder(),
                                onTap: _busy ? null : _toggle,
                                child: Center(
                                  child: _busy
                                      ? CircularProgressIndicator(
                                          strokeWidth: 3,
                                          color: _proxyState == ProxyStarted()
                                              ? MqColors.obsidian
                                              : MqColors.canvas,
                                        )
                                      : Column(
                                          mainAxisSize: MainAxisSize.min,
                                          children: [
                                            Icon(
                                              _isConnected
                                                  ? Icons.power_settings_new
                                                  : Icons.shield_outlined,
                                              size: 46,
                                              color:
                                                  _proxyState == ProxyStarted()
                                                      ? MqColors.obsidian
                                                      : MqColors.canvas,
                                            ),
                                            const SizedBox(height: 8),
                                            Text(
                                              _isConnected
                                                  ? l10n.disconnectAction
                                                  : l10n.connectAction,
                                              style: Theme.of(context)
                                                  .textTheme
                                                  .titleMedium
                                                  ?.copyWith(
                                                    fontWeight: FontWeight.w800,
                                                    color: _proxyState ==
                                                            ProxyStarted()
                                                        ? MqColors.obsidian
                                                        : MqColors.canvas,
                                                  ),
                                            ),
                                          ],
                                        ),
                                ),
                              ),
                            ),
                          ),
                        ),
                        const SizedBox(height: 20),
                        Text(
                          l10n.connectTitle,
                          style:
                              Theme.of(context).textTheme.titleMedium?.copyWith(
                                    fontWeight: FontWeight.w700,
                                  ),
                        ),
                        const SizedBox(height: 4),
                        Text(
                          l10n.connectSubtitle,
                          textAlign: TextAlign.center,
                          style:
                              Theme.of(context).textTheme.bodySmall?.copyWith(
                                    color: MqColors.mutedInk(isDark),
                                  ),
                        ),
                        if (_bannerError != null) ...[
                          const SizedBox(height: 16),
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 12,
                              vertical: 10,
                            ),
                            decoration: BoxDecoration(
                              color: errorColor.withValues(alpha: 0.1),
                              borderRadius: BorderRadius.circular(8),
                              border: Border.all(
                                color: errorColor.withValues(alpha: 0.35),
                              ),
                            ),
                            child: Row(
                              children: [
                                Icon(
                                  Icons.error_outline,
                                  color: errorColor,
                                  size: 20,
                                ),
                                const SizedBox(width: 8),
                                Expanded(
                                  child: Text(
                                    _bannerError!,
                                    style: TextStyle(
                                      color: errorColor,
                                      fontWeight: FontWeight.w600,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                        if (!_isSupportedPlatform) ...[
                          const SizedBox(height: 16),
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 12,
                              vertical: 10,
                            ),
                            decoration: BoxDecoration(
                              color: MqColors.gold.withValues(alpha: 0.16),
                              borderRadius: BorderRadius.circular(8),
                              border: Border.all(
                                color: MqColors.gold.withValues(alpha: 0.45),
                              ),
                            ),
                            child: Row(
                              children: [
                                Icon(
                                  Icons.info_outline,
                                  size: 18,
                                  color: MqColors.queueInk(isDark),
                                ),
                                const SizedBox(width: 8),
                                Expanded(
                                  child: Text(
                                    l10n.connectUnsupportedPlatform,
                                    style: Theme.of(context)
                                        .textTheme
                                        .bodySmall
                                        ?.copyWith(
                                          color: MqColors.queueInk(isDark),
                                          fontWeight: FontWeight.w600,
                                        ),
                                  ),
                                ),
                              ],
                            ),
                          ),
                        ],
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 12),
                Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(
                      Icons.verified_user_outlined,
                      size: 15,
                      color: MqColors.mutedInk(isDark),
                    ),
                    const SizedBox(width: 6),
                    Flexible(
                      child: Text(
                        l10n.connectSecureBanner,
                        textAlign: TextAlign.center,
                        style: Theme.of(context).textTheme.bodySmall?.copyWith(
                              color: MqColors.mutedInk(isDark),
                            ),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _ActiveSubscriptionCard extends StatelessWidget {
  const _ActiveSubscriptionCard({
    required this.entitlement,
    required this.l10n,
    required this.isDark,
  });

  final Entitlement entitlement;
  final AppLocalizations l10n;
  final bool isDark;

  @override
  Widget build(BuildContext context) {
    final quota = entitlement.trafficQuotaGb > 0
        ? entitlement.trafficQuotaGb
        : 1;
    final progress = (entitlement.trafficUsedGb / quota).clamp(0.0, 1.0);
    final usedLabel = entitlement.trafficUsedGb.toStringAsFixed(1);

    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              children: [
                Icon(
                  Icons.bolt,
                  size: 18,
                  color: MqColors.accentInk(isDark),
                ),
                const SizedBox(width: 6),
                Text(
                  l10n.activeSubscriptionLabel,
                  style: Theme.of(context).textTheme.labelMedium?.copyWith(
                        color: MqColors.mutedInk(isDark),
                        fontWeight: FontWeight.w700,
                      ),
                ),
                const Spacer(),
                Container(
                  padding: const EdgeInsets.symmetric(
                    horizontal: 8,
                    vertical: 3,
                  ),
                  decoration: BoxDecoration(
                    color: MqColors.emerald.withValues(alpha: 0.16),
                    borderRadius: BorderRadius.circular(999),
                  ),
                  child: Text(
                    l10n.statusActive,
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w700,
                      color: MqColors.accentInk(isDark),
                    ),
                  ),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Text(
              entitlement.packageName ?? '#${entitlement.packageId}',
              style: Theme.of(context).textTheme.titleMedium?.copyWith(
                    fontWeight: FontWeight.w800,
                  ),
            ),
            const SizedBox(height: 10),
            ClipRRect(
              borderRadius: BorderRadius.circular(999),
              child: LinearProgressIndicator(
                value: progress,
                minHeight: 7,
                backgroundColor: MqColors.cardBorder(isDark),
                valueColor: AlwaysStoppedAnimation<Color>(
                  entitlement.trafficExhausted
                      ? Theme.of(context).colorScheme.error
                      : MqColors.emerald,
                ),
              ),
            ),
            const SizedBox(height: 8),
            Row(
              children: [
                Flexible(
                  child: Text(
                    l10n.trafficQuotaUsage(
                      usedLabel,
                      entitlement.trafficQuotaGb,
                    ),
                    style: Theme.of(context).textTheme.bodySmall?.copyWith(
                          color: MqColors.mutedInk(isDark),
                        ),
                  ),
                ),
                if (entitlement.endsAt != null) ...[
                  const SizedBox(width: 8),
                  Flexible(
                    child: Text(
                      l10n.entitlementEndsAt(entitlement.endsAt!),
                      textAlign: TextAlign.end,
                      style: Theme.of(context).textTheme.bodySmall?.copyWith(
                            color: MqColors.mutedInk(isDark),
                          ),
                    ),
                  ),
                ],
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _EmptySubscriptionCard extends StatelessWidget {
  const _EmptySubscriptionCard({required this.l10n, required this.isDark});

  final AppLocalizations l10n;
  final bool isDark;

  @override
  Widget build(BuildContext context) {
    final router = GoRouter.maybeOf(context);
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Row(
              children: [
                Icon(
                  Icons.shield_moon_outlined,
                  size: 18,
                  color: MqColors.mutedInk(isDark),
                ),
                const SizedBox(width: 8),
                Expanded(
                  child: Text(
                    l10n.noActiveSubscriptionTitle,
                    style: Theme.of(context).textTheme.titleSmall?.copyWith(
                          fontWeight: FontWeight.w700,
                        ),
                  ),
                ),
              ],
            ),
            if (router != null) ...[
              const SizedBox(height: 12),
              OutlinedButton.icon(
                onPressed: () => router.go('/home/store'),
                icon: const Icon(Icons.storefront_outlined, size: 18),
                label: Text(l10n.noActiveSubscriptionCta),
              ),
            ],
          ],
        ),
      ),
    );
  }
}