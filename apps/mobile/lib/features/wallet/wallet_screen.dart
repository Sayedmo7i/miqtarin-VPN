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
        padding: const EdgeInsets.all(20),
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
            Container(
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(14),
                gradient: const LinearGradient(
                  begin: AlignmentDirectional.topStart,
                  end: AlignmentDirectional.bottomEnd,
                  colors: [MqColors.pine, MqColors.obsidian],
                ),
                border: Border.all(
                  color: MqColors.emerald.withValues(alpha: 0.35),
                ),
              ),
              padding: const EdgeInsets.all(24),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    children: [
                      Container(
                        width: 40,
                        height: 40,
                        decoration: BoxDecoration(
                          color: MqColors.emerald.withValues(alpha: 0.16),
                          borderRadius: BorderRadius.circular(10),
                        ),
                        child: const Icon(
                          Icons.account_balance_wallet_outlined,
                          color: MqColors.emerald,
                          size: 22,
                        ),
                      ),
                      const SizedBox(width: 12),
                      Expanded(
                        child: Text(
                          l10n.walletBalanceTitle,
                          style: Theme.of(context).textTheme.titleMedium?.copyWith(
                                color: MqColors.canvas.withValues(alpha: 0.88),
                                fontWeight: FontWeight.w600,
                              ),
                        ),
                      ),
                    ],
                  ),
                  const SizedBox(height: 18),
                  Text(
                    _formatBalance(_wallet!.balanceEgp, _wallet!.currency),
                    style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                          fontWeight: FontWeight.w800,
                          color: MqColors.canvas,
                        ),
                  ),
                  const SizedBox(height: 18),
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
              ),
            ),
            const SizedBox(height: 16),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(20),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Text(
                      l10n.walletLedgerTitle,
                      style: Theme.of(context).textTheme.titleMedium?.copyWith(
                            fontWeight: FontWeight.w800,
                          ),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      l10n.walletLedgerSummary,
                      style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                            color: MqColors.mutedInk(isDark),
                          ),
                    ),
                    const SizedBox(height: 16),
                    _LedgerRuleRow(
                      icon: Icons.south_west,
                      iconColor: MqColors.accentInk(isDark),
                      text: l10n.ledgerCreditHint,
                    ),
                    const SizedBox(height: 10),
                    _LedgerRuleRow(
                      icon: Icons.north_east,
                      iconColor: MqColors.queueInk(isDark),
                      text: l10n.ledgerDebitHint,
                    ),
                  ],
                ),
              ),
            ),
          ],
        ],
      ),
    );
  }
}

class _LedgerRuleRow extends StatelessWidget {
  const _LedgerRuleRow({
    required this.icon,
    required this.iconColor,
    required this.text,
  });

  final IconData icon;
  final Color iconColor;
  final String text;

  @override
  Widget build(BuildContext context) {
    return Row(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Container(
          width: 28,
          height: 28,
          decoration: BoxDecoration(
            color: iconColor.withValues(alpha: 0.14),
            borderRadius: BorderRadius.circular(8),
          ),
          child: Icon(icon, size: 16, color: iconColor),
        ),
        const SizedBox(width: 10),
        Expanded(
          child: Padding(
            padding: const EdgeInsets.only(top: 4),
            child: Text(text, style: Theme.of(context).textTheme.bodyMedium),
          ),
        ),
      ],
    );
  }
}