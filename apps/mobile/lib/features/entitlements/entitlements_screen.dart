import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:muqtaren_vpn/l10n/app_localizations.dart';
import 'package:share_plus/share_plus.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/customer_api.dart';
import '../../core/api/models/entitlement.dart';
import '../../core/theme/mq_colors.dart';

class EntitlementsScreen extends StatefulWidget {
  const EntitlementsScreen({super.key, required this.customerApi});

  final CustomerApi customerApi;

  @override
  State<EntitlementsScreen> createState() => EntitlementsScreenState();
}

class EntitlementsScreenState extends State<EntitlementsScreen> {
  List<Entitlement> _items = [];
  bool _loading = true;
  String? _error;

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
      final items = await widget.customerApi.fetchEntitlements();
      if (!mounted) return;
      setState(() {
        _items = items;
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

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    final isDark = Theme.of(context).brightness == Brightness.dark;

    if (_loading && _items.isEmpty) {
      return const Center(child: CircularProgressIndicator());
    }

    if (_error != null && _items.isEmpty) {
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

    final active = _items.where((e) => e.isActive).toList();
    final queued = _items.where((e) => e.isQueued).toList();

    return RefreshIndicator(
      onRefresh: refresh,
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(20),
        children: [
          _SectionHeader(
            title: l10n.entitlementsActiveTitle,
            icon: Icons.bolt,
            color: MqColors.accentInk(isDark),
            count: active.length,
          ),
          const SizedBox(height: 10),
          if (active.isEmpty)
            _EmptySection(message: l10n.entitlementsActiveEmpty, isDark: isDark)
          else
            ...active.map(
              (e) => _EntitlementCard(
                entitlement: e,
                l10n: l10n,
                customerApi: widget.customerApi,
              ),
            ),
          const SizedBox(height: 24),
          _SectionHeader(
            title: l10n.entitlementsQueuedTitle,
            icon: Icons.schedule,
            color: MqColors.queueInk(isDark),
            count: queued.length,
          ),
          const SizedBox(height: 10),
          if (queued.isEmpty)
            _EmptySection(message: l10n.entitlementsQueuedEmpty, isDark: isDark)
          else
            ...queued.map(
              (e) => _EntitlementCard(
                entitlement: e,
                l10n: l10n,
                customerApi: widget.customerApi,
              ),
            ),
        ],
      ),
    );
  }
}

class _SectionHeader extends StatelessWidget {
  const _SectionHeader({
    required this.title,
    required this.icon,
    required this.color,
    required this.count,
  });

  final String title;
  final IconData icon;
  final Color color;
  final int count;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Icon(icon, size: 20, color: color),
        const SizedBox(width: 8),
        Text(
          title,
          style: Theme.of(context).textTheme.titleMedium?.copyWith(
                fontWeight: FontWeight.w800,
              ),
        ),
        const SizedBox(width: 8),
        Container(
          padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 3),
          decoration: BoxDecoration(
            color: color.withValues(alpha: 0.14),
            borderRadius: BorderRadius.circular(999),
          ),
          child: Text(
            '$count',
            style: TextStyle(
              fontSize: 12,
              fontWeight: FontWeight.w700,
              color: color,
            ),
          ),
        ),
      ],
    );
  }
}

class _EmptySection extends StatelessWidget {
  const _EmptySection({required this.message, required this.isDark});

  final String message;
  final bool isDark;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Text(
          message,
          textAlign: TextAlign.center,
          style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                color: MqColors.mutedInk(isDark),
              ),
        ),
      ),
    );
  }
}

class _EntitlementCard extends StatelessWidget {
  const _EntitlementCard({
    required this.entitlement,
    required this.l10n,
    required this.customerApi,
  });

  final Entitlement entitlement;
  final AppLocalizations l10n;
  final CustomerApi customerApi;

  Future<void> _exportProfile(BuildContext context) async {
    final l10n = AppLocalizations.of(context)!;
    final proceed = await showDialog<bool>(
      context: context,
      builder: (ctx) => AlertDialog(
        title: Text(l10n.exportProfileWarningTitle),
        content: Text(l10n.exportProfileWarningBody),
        actions: [
          TextButton(
            onPressed: () => Navigator.of(ctx).pop(false),
            child: Text(l10n.cancel),
          ),
          FilledButton(
            onPressed: () => Navigator.of(ctx).pop(true),
            child: Text(l10n.exportProfileConfirm),
          ),
        ],
      ),
    );
    if (proceed != true || !context.mounted) return;

    try {
      final exportProfile = await customerApi.fetchExportProfile();
      if (!context.mounted) return;
      await Clipboard.setData(ClipboardData(text: exportProfile));
      if (!context.mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(l10n.exportProfileCopied)),
      );
      await SharePlus.instance.share(
        ShareParams(
          text: exportProfile,
          subject: l10n.exportProfileAction,
        ),
      );
    } on ApiException catch (e) {
      if (!context.mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(e.message)),
      );
    } catch (_) {
      if (!context.mounted) return;
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(l10n.exportProfileFailed)),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final name = entitlement.packageName ?? '#${entitlement.packageId}';
    final quota =
        entitlement.trafficQuotaGb > 0 ? entitlement.trafficQuotaGb : 1;
    final progress = (entitlement.trafficUsedGb / quota).clamp(0.0, 1.0);
    final usedLabel = entitlement.trafficUsedGb.toStringAsFixed(1);

    return Padding(
      padding: const EdgeInsets.only(bottom: 12),
      child: Card(
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Row(
                children: [
                  Expanded(
                    child: Text(
                      name,
                      style: Theme.of(context).textTheme.titleMedium?.copyWith(
                            fontWeight: FontWeight.w800,
                          ),
                    ),
                  ),
                  _StatusBadge(
                    entitlement: entitlement,
                    l10n: l10n,
                    isDark: isDark,
                  ),
                ],
              ),
              const SizedBox(height: 8),
              Text(
                l10n.entitlementDuration(entitlement.durationDays),
                style: Theme.of(context).textTheme.bodySmall?.copyWith(
                      color: MqColors.mutedInk(isDark),
                    ),
              ),
              if (entitlement.isActive) ...[
                const SizedBox(height: 12),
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
                const SizedBox(height: 6),
                Row(
                  children: [
                    Text(
                      l10n.trafficQuotaUsage(
                        usedLabel,
                        entitlement.trafficQuotaGb,
                      ),
                      style: Theme.of(context).textTheme.bodySmall?.copyWith(
                            color: MqColors.mutedInk(isDark),
                          ),
                    ),
                    const Spacer(),
                    if (entitlement.trafficExhausted)
                      Text(
                        l10n.trafficExhaustedLabel,
                        style: Theme.of(context).textTheme.bodySmall?.copyWith(
                              color: Theme.of(context).colorScheme.error,
                              fontWeight: FontWeight.w700,
                            ),
                      )
                    else if (entitlement.endsAt != null)
                      Text(
                        l10n.entitlementEndsAt(entitlement.endsAt!),
                        style: Theme.of(context).textTheme.bodySmall?.copyWith(
                              color: MqColors.mutedInk(isDark),
                            ),
                      ),
                  ],
                ),
                const SizedBox(height: 16),
                OutlinedButton.icon(
                  onPressed: () => _exportProfile(context),
                  icon: const Icon(Icons.ios_share_outlined, size: 20),
                  label: Text(l10n.exportProfileAction),
                ),
              ],
              if (entitlement.isQueued && entitlement.queuePosition != null) ...[
                const SizedBox(height: 6),
                Text(
                  l10n.entitlementQueuePosition(entitlement.queuePosition!),
                  style: Theme.of(context).textTheme.bodySmall?.copyWith(
                        color: MqColors.queueInk(isDark),
                        fontWeight: FontWeight.w700,
                      ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

class _StatusBadge extends StatelessWidget {
  const _StatusBadge({
    required this.entitlement,
    required this.l10n,
    required this.isDark,
  });

  final Entitlement entitlement;
  final AppLocalizations l10n;
  final bool isDark;

  @override
  Widget build(BuildContext context) {
    final isActive = entitlement.isActive;
    final tint = isActive ? MqColors.emerald : MqColors.gold;
    final fg =
        isActive ? MqColors.accentInk(isDark) : MqColors.queueInk(isDark);
    final label = isActive ? l10n.statusActive : l10n.statusQueued;

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: tint.withValues(alpha: 0.16),
        borderRadius: BorderRadius.circular(999),
        border: Border.all(color: tint.withValues(alpha: 0.5)),
      ),
      child: Text(
        label,
        style: TextStyle(
          fontWeight: FontWeight.w700,
          color: fg,
          fontSize: 12,
        ),
      ),
    );
  }
}