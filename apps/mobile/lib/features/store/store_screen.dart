import 'package:flutter/material.dart';
import 'package:intl/intl.dart';
import 'package:muqtaren_vpn/l10n/app_localizations.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/customer_api.dart';
import '../../core/api/models/vpn_package.dart';
import '../../core/theme/mq_colors.dart';

class StoreScreen extends StatefulWidget {
  const StoreScreen({super.key, required this.customerApi});

  final CustomerApi customerApi;

  @override
  State<StoreScreen> createState() => StoreScreenState();
}

class StoreScreenState extends State<StoreScreen> {
  List<VpnPackage> _packages = [];
  bool _loading = true;
  String? _error;
  int? _purchasingId;

  @override
  void initState() {
    super.initState();
    refresh();
  }

  Future<void> refresh() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final packages = await widget.customerApi.fetchPackages();
      if (!mounted) return;
      setState(() {
        _packages = packages;
        _loading = false;
      });
    } on ApiException catch (e) {
      if (!mounted) return;
      setState(() {
        _error = e.message;
        _loading = false;
      });
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _error = AppLocalizations.of(context)!.genericError;
        _loading = false;
      });
    }
  }

  Future<void> _purchase(VpnPackage package) async {
    final l10n = AppLocalizations.of(context)!;
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: Text(l10n.purchaseConfirmTitle),
        content: Text(l10n.purchaseConfirmBody(package.name, package.priceEgp)),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: Text(l10n.cancel),
          ),
          FilledButton(
            onPressed: () => Navigator.pop(context, true),
            child: Text(l10n.purchaseAction),
          ),
        ],
      ),
    );
    if (confirmed != true || !mounted) return;

    setState(() => _purchasingId = package.id);
    try {
      final entitlement = await widget.customerApi.purchasePackage(package.id);
      if (!mounted) return;
      final message = entitlement.isQueued
          ? l10n.purchaseQueued(entitlement.queuePosition ?? 0)
          : l10n.purchaseActive;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(message)),
      );
    } on ApiException catch (e) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(e.message)),
      );
    } catch (_) {
      if (!mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(l10n.genericError)),
      );
    } finally {
      if (mounted) setState(() => _purchasingId = null);
    }
  }

  String _priceLabel(int egp) =>
      '${NumberFormat('#,###', 'ar_EG').format(egp)} EGP';

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    final isDark = Theme.of(context).brightness == Brightness.dark;

    if (_loading && _packages.isEmpty) {
      return const Center(child: CircularProgressIndicator());
    }

    if (_error != null && _packages.isEmpty) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Text(_error!, textAlign: TextAlign.center),
              const SizedBox(height: 16),
              OutlinedButton(onPressed: refresh, child: Text(l10n.retry)),
            ],
          ),
        ),
      );
    }

    if (_packages.isEmpty) {
      return Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Text(l10n.storeEmpty, textAlign: TextAlign.center),
        ),
      );
    }

    return RefreshIndicator(
      onRefresh: refresh,
      child: ListView.separated(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(20),
        itemCount: _packages.length,
        separatorBuilder: (context, index) => const SizedBox(height: 14),
        itemBuilder: (context, index) {
          final pkg = _packages[index];
          final busy = _purchasingId == pkg.id;
          return Card(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(
                        child: Text(
                          pkg.name,
                          style:
                              Theme.of(context).textTheme.titleLarge?.copyWith(
                                    fontWeight: FontWeight.w800,
                                  ),
                        ),
                      ),
                      if (pkg.profileSecurity != null &&
                          pkg.profileSecurity!.isNotEmpty)
                        Container(
                          padding: const EdgeInsets.symmetric(
                            horizontal: 10,
                            vertical: 4,
                          ),
                          decoration: BoxDecoration(
                            color: MqColors.emerald.withValues(alpha: 0.14),
                            borderRadius: BorderRadius.circular(999),
                            border: Border.all(
                              color: MqColors.emerald.withValues(alpha: 0.35),
                            ),
                          ),
                          child: Text(
                            pkg.profileSecurity!.toUpperCase(),
                            style: TextStyle(
                              fontSize: 11,
                              fontWeight: FontWeight.w700,
                              color: MqColors.accentInk(isDark),
                            ),
                          ),
                        ),
                    ],
                  ),
                  if (pkg.description != null && pkg.description!.isNotEmpty) ...[
                    const SizedBox(height: 6),
                    Text(
                      pkg.description!,
                      style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                            color: MqColors.mutedInk(isDark),
                          ),
                    ),
                  ],
                  const SizedBox(height: 16),
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 12,
                      vertical: 12,
                    ),
                    decoration: BoxDecoration(
                      color: isDark
                          ? MqColors.elevated
                          : MqColors.pine.withValues(alpha: 0.04),
                      borderRadius: BorderRadius.circular(10),
                      border: Border.all(color: MqColors.cardBorder(isDark)),
                    ),
                    child: Row(
                      children: [
                        Expanded(
                          child: _StatItem(
                            icon: Icons.data_usage,
                            label: l10n.packageTraffic(pkg.trafficQuotaGb),
                            isDark: isDark,
                          ),
                        ),
                        Expanded(
                          child: _StatItem(
                            icon: Icons.calendar_month,
                            label: l10n.packageDays(pkg.durationDays),
                            isDark: isDark,
                          ),
                        ),
                        Expanded(
                          child: _StatItem(
                            icon: Icons.devices,
                            label: l10n.packageDevices(
                              pkg.concurrentConnectionLimit,
                            ),
                            isDark: isDark,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            _priceLabel(pkg.priceEgp),
                            style: Theme.of(context)
                                .textTheme
                                .titleLarge
                                ?.copyWith(
                                  color: MqColors.accentInk(isDark),
                                  fontWeight: FontWeight.w800,
                                ),
                          ),
                        ],
                      ),
                      const Spacer(),
                      SizedBox(
                        width: 140,
                        child: FilledButton(
                          onPressed: busy ? null : () => _purchase(pkg),
                          child: busy
                              ? const SizedBox(
                                  height: 22,
                                  width: 22,
                                  child: CircularProgressIndicator(
                                    strokeWidth: 2,
                                  ),
                                )
                              : Text(l10n.purchaseAction),
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
          );
        },
      ),
    );
  }
}

class _StatItem extends StatelessWidget {
  const _StatItem({
    required this.icon,
    required this.label,
    required this.isDark,
  });

  final IconData icon;
  final String label;
  final bool isDark;

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      mainAxisSize: MainAxisSize.min,
      children: [
        Icon(icon, size: 15, color: MqColors.accentInk(isDark)),
        const SizedBox(width: 5),
        Flexible(
          child: Text(
            label,
            overflow: TextOverflow.ellipsis,
            style: Theme.of(context).textTheme.bodySmall?.copyWith(
                  fontWeight: FontWeight.w600,
                ),
          ),
        ),
      ],
    );
  }
}