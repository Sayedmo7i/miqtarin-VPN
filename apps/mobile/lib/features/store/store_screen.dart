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
      ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text(message)));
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
      return Center(child: Text(l10n.storeEmpty));
    }

    return RefreshIndicator(
      onRefresh: refresh,
      child: ListView.separated(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(24),
        itemCount: _packages.length,
        separatorBuilder: (context, index) => const SizedBox(height: 12),
        itemBuilder: (context, index) {
          final pkg = _packages[index];
          final busy = _purchasingId == pkg.id;
          return Card(
            child: Padding(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Text(
                    pkg.name,
                    style: Theme.of(context).textTheme.titleLarge?.copyWith(
                          fontWeight: FontWeight.w700,
                        ),
                  ),
                  if (pkg.description != null && pkg.description!.isNotEmpty) ...[
                    const SizedBox(height: 6),
                    Text(
                      pkg.description!,
                      style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                            color: isDark ? MqColors.steel : MqColors.textMuted,
                          ),
                    ),
                  ],
                  const SizedBox(height: 12),
                  Wrap(
                    spacing: 16,
                    runSpacing: 8,
                    children: [
                      _ChipStat(
                        icon: Icons.calendar_month,
                        label: l10n.packageDays(pkg.durationDays),
                      ),
                      _ChipStat(
                        icon: Icons.data_usage,
                        label: l10n.packageTraffic(pkg.trafficQuotaGb),
                      ),
                      _ChipStat(
                        icon: Icons.devices,
                        label: l10n.packageDevices(pkg.concurrentConnectionLimit),
                      ),
                    ],
                  ),
                  const SizedBox(height: 16),
                  Row(
                    children: [
                      Text(
                        _priceLabel(pkg.priceEgp),
                        style: Theme.of(context).textTheme.titleMedium?.copyWith(
                              color: MqColors.pine,
                              fontWeight: FontWeight.w800,
                            ),
                      ),
                      const Spacer(),
                      FilledButton(
                        onPressed: busy ? null : () => _purchase(pkg),
                        child: busy
                            ? const SizedBox(
                                height: 22,
                                width: 22,
                                child: CircularProgressIndicator(strokeWidth: 2),
                              )
                            : Text(l10n.purchaseAction),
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

class _ChipStat extends StatelessWidget {
  const _ChipStat({required this.icon, required this.label});

  final IconData icon;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: [
        Icon(icon, size: 16),
        const SizedBox(width: 4),
        Text(label, style: Theme.of(context).textTheme.bodySmall),
      ],
    );
  }
}