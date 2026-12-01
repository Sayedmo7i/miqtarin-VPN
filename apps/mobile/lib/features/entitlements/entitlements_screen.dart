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
        padding: const EdgeInsets.all(24),
        children: [
          _SectionHeader(
            title: l10n.entitlementsActiveTitle,
            color: MqColors.emerald,
            count: active.length,
          ),
          const SizedBox(height: 8),
          if (active.isEmpty)
            _EmptySection(message: l10n.entitlementsActiveEmpty)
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
            color: MqColors.gold,
            count: queued.length,
          ),
          const SizedBox(height: 8),
          if (queued.isEmpty)
            _EmptySection(message: l10n.entitlementsQueuedEmpty)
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
    required this.color,
    required this.count,
  });

  final String title;
  final Color color;
  final int count;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Container(
          width: 4,
          height: 24,
          decoration: BoxDecoration(
            color: color,
            borderRadius: BorderRadius.circular(8),
          ),
        ),
        const SizedBox(width: 10),
        Text(
          title,
          style: Theme.of(context).textTheme.titleMedium?.copyWith(
                fontWeight: FontWeight.w800,
              ),
        ),
        const SizedBox(width: 8),
        CircleAvatar(
          radius: 14,
          backgroundColor: color.withValues(alpha: 0.2),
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
  const _EmptySection({required this.message});

  final String message;

  @override
  Widget build(BuildContext context) {
    return Card(
      child: Padding(
        padding: const EdgeInsets.all(20),
        child: Text(
          message,
          textAlign: TextAlign.center,
          style: Theme.of(context).textTheme.bodyMedium,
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
      await Share.share(exportProfile, subject: l10n.exportProfileAction);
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
                            fontWeight: FontWeight.w700,
                          ),
                    ),
                  ),
                  _StatusBadge(entitlement: entitlement, l10n: l10n),
                ],
              ),
              const SizedBox(height: 8),
              Text(
                l10n.entitlementDuration(entitlement.durationDays),
                style: Theme.of(context).textTheme.bodySmall?.copyWith(
                      color: isDark ? MqColors.steel : MqColors.textMuted,
                    ),
              ),
              if (entitlement.isActive && entitlement.endsAt != null) ...[
                const SizedBox(height: 4),
                Text(
                  l10n.entitlementEndsAt(entitlement.endsAt!),
                  style: Theme.of(context).textTheme.bodySmall,
                ),
              ],
              if (entitlement.isQueued && entitlement.queuePosition != null) ...[
                const SizedBox(height: 4),
                Text(
                  l10n.entitlementQueuePosition(entitlement.queuePosition!),
                  style: Theme.of(context).textTheme.bodySmall?.copyWith(
                        color: MqColors.gold,
                      ),
                ),
              ],
              if (entitlement.isActive) ...[
                const SizedBox(height: 16),
                OutlinedButton.icon(
                  onPressed: () => _exportProfile(context),
                  icon: const Icon(Icons.ios_share_outlined, size: 20),
                  label: Text(l10n.exportProfileAction),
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
  const _StatusBadge({required this.entitlement, required this.l10n});

  final Entitlement entitlement;
  final AppLocalizations l10n;

  @override
  Widget build(BuildContext context) {
    final isActive = entitlement.isActive;
    final bg = isActive ? MqColors.emerald : MqColors.gold;
    final fg = isActive ? MqColors.obsidian : MqColors.text;
    final label = isActive ? l10n.statusActive : l10n.statusQueued;

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 4),
      decoration: BoxDecoration(
        color: bg.withValues(alpha: 0.25),
        borderRadius: BorderRadius.circular(8),
        border: Border.all(color: bg),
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