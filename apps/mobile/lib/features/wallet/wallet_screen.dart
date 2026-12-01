import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:intl/intl.dart';
import 'package:muqtaren_vpn/l10n/app_localizations.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/customer_api.dart';
import '../../core/api/models/wallet_snapshot.dart';
import '../../core/theme/mq_colors.dart';

class WalletScreen extends StatefulWidget {
  const WalletScreen({super.key, required this.customerApi});

  final CustomerApi customerApi;

  @override
  State<WalletScreen> createState() => WalletScreenState();
}

class WalletScreenState extends State<WalletScreen> {
  WalletSnapshot? _wallet;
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
      final wallet = await widget.customerApi.fetchWallet();
      if (!mounted) return;
      setState(() {
        _wallet = wallet;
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
      final l10n = AppLocalizations.of(context)!;
      setState(() {
        _error = l10n.genericError;
        _loading = false;
      });
    }
  }

  String _formatBalance(int amount, String currency) {
    final formatted = NumberFormat('#,###', 'ar_EG').format(amount);
    return '$formatted $currency';
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    final isDark = Theme.of(context).brightness == Brightness.dark;

    return RefreshIndicator(
      onRefresh: refresh,
      child: ListView(
        physics: const AlwaysScrollableScrollPhysics(),
        padding: const EdgeInsets.all(24),
        children: [
          if (_loading && _wallet == null)
            const Padding(
              padding: EdgeInsets.all(48),
              child: Center(child: CircularProgressIndicator()),
            )
          else if (_error != null && _wallet == null)
            Card(
              child: Padding(
                padding: const EdgeInsets.all(24),
                child: Column(
                  children: [
                    Text(
                      _error!,
                      style: TextStyle(color: Theme.of(context).colorScheme.error),
                      textAlign: TextAlign.center,
                    ),
                    const SizedBox(height: 16),
                    OutlinedButton(
                      onPressed: refresh,
                      child: Text(l10n.retry),
                    ),
                  ],
                ),
              ),
            )
          else ...[
            Card(
              child: Padding(
                padding: const EdgeInsets.all(24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(
                      l10n.walletBalanceTitle,
                      style: Theme.of(context).textTheme.titleMedium?.copyWith(
                            color: isDark ? MqColors.steel : MqColors.textMuted,
                          ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      _formatBalance(_wallet!.balanceEgp, _wallet!.currency),
                      style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                            fontWeight: FontWeight.w800,
                            color: MqColors.pine,
                          ),
                    ),
                    const SizedBox(height: 16),
                    Container(
                      height: 4,
                      decoration: BoxDecoration(
                        borderRadius: BorderRadius.circular(8),
                        gradient: const LinearGradient(
                          colors: [MqColors.pine, MqColors.gold],
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(24),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(
                      l10n.walletLedgerTitle,
                      style: Theme.of(context).textTheme.titleMedium?.copyWith(
                            fontWeight: FontWeight.w700,
                          ),
                    ),
                    const SizedBox(height: 8),
                    Text(
                      l10n.walletLedgerSummary,
                      style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                            color: isDark ? MqColors.steel : MqColors.textMuted,
                          ),
                    ),
                    const SizedBox(height: 8),
                    Row(
                      children: [
                        Icon(Icons.south_west, size: 18, color: MqColors.emerald),
                        const SizedBox(width: 8),
                        Expanded(child: Text(l10n.ledgerCreditHint)),
                      ],
                    ),
                    const SizedBox(height: 6),
                    Row(
                      children: [
                        Icon(Icons.north_east, size: 18, color: MqColors.gold),
                        const SizedBox(width: 8),
                        Expanded(child: Text(l10n.ledgerDebitHint)),
                      ],
                    ),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 24),
            FilledButton.icon(
              onPressed: _loading
                  ? null
                  : () async {
                      await context.push<bool>('/home/recharge');
                      if (mounted) await refresh();
                    },
              icon: const Icon(Icons.add_card),
              label: Text(l10n.rechargeAction),
            ),
          ],
        ],
      ),
    );
  }
}