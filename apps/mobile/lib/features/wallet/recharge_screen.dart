import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';
import 'package:muqtaren_vpn/l10n/app_localizations.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/customer_api.dart';
import '../../core/theme/mq_colors.dart';

class RechargeScreen extends StatefulWidget {
  const RechargeScreen({super.key, required this.customerApi});

  final CustomerApi customerApi;

  @override
  State<RechargeScreen> createState() => _RechargeScreenState();
}

class _RechargeScreenState extends State<RechargeScreen> {
  static const _quickAmounts = [50, 100, 200, 500];

  final _formKey = GlobalKey<FormState>();
  final _amountController = TextEditingController();
  final _phoneController = TextEditingController();
  final _gatewayIdController = TextEditingController(text: '1');

  String _gatewayKind = 'vodafone_cash';
  int? _selectedPreset;
  bool _loading = false;
  String? _error;
  String? _success;

  @override
  void initState() {
    super.initState();
    _amountController.addListener(_syncPreset);
  }

  void _syncPreset() {
    final parsed = int.tryParse(_amountController.text.trim());
    final match = _quickAmounts.contains(parsed) ? parsed : null;
    if (match != _selectedPreset && mounted) {
      setState(() => _selectedPreset = match);
    }
  }

  @override
  void dispose() {
    _amountController.removeListener(_syncPreset);
    _amountController.dispose();
    _phoneController.dispose();
    _gatewayIdController.dispose();
    super.dispose();
  }

  String get _gatewayCode => '$_gatewayKind:${_gatewayIdController.text.trim()}';

  Future<void> _submit() async {
    if (!_formKey.currentState!.validate()) {
      return;
    }
    setState(() {
      _loading = true;
      _error = null;
      _success = null;
    });
    final l10n = AppLocalizations.of(context)!;
    try {
      final amount = int.parse(_amountController.text.trim());
      final result = await widget.customerApi.createRecharge(
        amount: amount,
        gatewayCode: _gatewayCode,
        senderDetail: _phoneController.text.trim(),
      );
      if (!mounted) return;
      final statusMsg = result.autoApproved
          ? l10n.rechargeApproved(result.recharge.amountEgp)
          : l10n.rechargePending(result.recharge.amountEgp);
      setState(() {
        _success = statusMsg;
        _loading = false;
      });
    } on ApiException catch (e) {
      setState(() {
        _error = e.message;
        _loading = false;
      });
    } catch (_) {
      setState(() {
        _error = l10n.genericError;
        _loading = false;
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context)!;
    final isDark = Theme.of(context).brightness == Brightness.dark;
    final errorColor = Theme.of(context).colorScheme.error;

    return Scaffold(
      appBar: AppBar(
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: _loading ? null : () => context.pop(true),
        ),
        title: Text(l10n.rechargeTitle),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(20),
        child: Center(
          child: ConstrainedBox(
            constraints: const BoxConstraints(maxWidth: 460),
            child: Form(
              key: _formKey,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(16),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Icon(
                            Icons.info_outline,
                            size: 20,
                            color: MqColors.accentInk(isDark),
                          ),
                          const SizedBox(width: 10),
                          Expanded(
                            child: Text(
                              l10n.rechargeIntro,
                              style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                                    color: MqColors.mutedInk(isDark),
                                  ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                  const SizedBox(height: 16),
                  if (_error != null) ...[
                    Container(
                      padding: const EdgeInsets.all(12),
                      decoration: BoxDecoration(
                        color: errorColor.withValues(alpha: 0.1),
                        borderRadius: BorderRadius.circular(8),
                        border: Border.all(
                          color: errorColor.withValues(alpha: 0.35),
                        ),
                      ),
                      child: Row(
                        children: [
                          Icon(Icons.error_outline, color: errorColor, size: 20),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Text(
                              _error!,
                              style: TextStyle(
                                color: errorColor,
                                fontWeight: FontWeight.w600,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 16),
                  ],
                  if (_success != null) ...[
                    Container(
                      padding: const EdgeInsets.all(16),
                      decoration: BoxDecoration(
                        color: MqColors.emerald.withValues(alpha: 0.14),
                        borderRadius: BorderRadius.circular(12),
                        border: Border.all(
                          color: MqColors.emerald.withValues(alpha: 0.45),
                        ),
                      ),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          Row(
                            children: [
                              Icon(
                                Icons.check_circle_outline,
                                color: MqColors.accentInk(isDark),
                              ),
                              const SizedBox(width: 8),
                              Expanded(
                                child: Text(
                                  _success!,
                                  style: Theme.of(context)
                                      .textTheme
                                      .titleSmall
                                      ?.copyWith(
                                        color: MqColors.accentInk(isDark),
                                        fontWeight: FontWeight.w700,
                                      ),
                                ),
                              ),
                            ],
                          ),
                          const SizedBox(height: 12),
                          FilledButton(
                            onPressed: () => context.pop(true),
                            child: Text(l10n.backToWallet),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(height: 16),
                  ],
                  Card(
                    child: Padding(
                      padding: const EdgeInsets.all(20),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          Text(
                            l10n.rechargeGateway,
                            style: Theme.of(context)
                                .textTheme
                                .titleSmall
                                ?.copyWith(fontWeight: FontWeight.w700),
                          ),
                          const SizedBox(height: 10),
                          SegmentedButton<String>(
                            segments: [
                              ButtonSegment(
                                value: 'vodafone_cash',
                                label: Text(l10n.gatewayVodafone),
                                icon: const Icon(Icons.phone_android),
                              ),
                              ButtonSegment(
                                value: 'instapay',
                                label: Text(l10n.gatewayInstapay),
                                icon: const Icon(Icons.bolt),
                              ),
                            ],
                            selected: {_gatewayKind},
                            onSelectionChanged: _loading
                                ? null
                                : (selected) {
                                    setState(() => _gatewayKind = selected.first);
                                  },
                          ),
                          const SizedBox(height: 8),
                          Text(
                            _gatewayKind == 'vodafone_cash'
                                ? l10n.gatewayVodafoneHint
                                : l10n.gatewayInstapayHint,
                            style: Theme.of(context).textTheme.bodySmall?.copyWith(
                                  color: MqColors.mutedInk(isDark),
                                ),
                          ),
                          const SizedBox(height: 16),
                          TextFormField(
                            controller: _gatewayIdController,
                            keyboardType: TextInputType.number,
                            inputFormatters: [
                              FilteringTextInputFormatter.digitsOnly,
                            ],
                            onChanged: (_) => setState(() {}),
                            decoration: InputDecoration(
                              labelText: l10n.rechargeGatewayId,
                              helperText: l10n.rechargeGatewayIdHint,
                            ),
                            validator: (v) {
                              if (v == null || v.trim().isEmpty) {
                                return l10n.fieldRequired;
                              }
                              final id = int.tryParse(v.trim());
                              if (id == null || id < 1) return l10n.fieldInvalid;
                              return null;
                            },
                          ),
                          const SizedBox(height: 14),
                          TextFormField(
                            controller: _phoneController,
                            keyboardType: TextInputType.phone,
                            inputFormatters: [
                              FilteringTextInputFormatter.allow(RegExp(r'0-9')),
                            ],
                            decoration: InputDecoration(
                              labelText: l10n.rechargeSenderPhone,
                              hintText: '01012345678',
                              prefixIcon: const Icon(Icons.dialpad),
                            ),
                            validator: (v) {
                              if (v == null || v.isEmpty) {
                                return l10n.fieldRequired;
                              }
                              if (!RegExp(r'^01\d{9}$').hasMatch(v)) {
                                return l10n.rechargePhoneInvalid;
                              }
                              return null;
                            },
                          ),
                          const SizedBox(height: 16),
                          Text(
                            l10n.quickAmountsLabel,
                            style: Theme.of(context)
                                .textTheme
                                .labelMedium
                                ?.copyWith(
                                  color: MqColors.mutedInk(isDark),
                                  fontWeight: FontWeight.w700,
                                ),
                          ),
                          const SizedBox(height: 8),
                          Wrap(
                            spacing: 8,
                            runSpacing: 8,
                            children: _quickAmounts.map((amount) {
                              final selected = _selectedPreset == amount;
                              return ChoiceChip(
                                label: Text(l10n.amountChipEgp(amount)),
                                selected: selected,
                                onSelected: _loading
                                    ? null
                                    : (_) {
                                        _amountController.text = '$amount';
                                      },
                              );
                            }).toList(),
                          ),
                          const SizedBox(height: 14),
                          TextFormField(
                            controller: _amountController,
                            keyboardType: TextInputType.number,
                            inputFormatters: [
                              FilteringTextInputFormatter.digitsOnly,
                            ],
                            decoration: InputDecoration(
                              labelText: l10n.rechargeAmount,
                              suffixText: 'EGP',
                              prefixIcon: const Icon(Icons.payments_outlined),
                            ),
                            validator: (v) {
                              if (v == null || v.trim().isEmpty) {
                                return l10n.fieldRequired;
                              }
                              final amount = int.tryParse(v.trim());
                              if (amount == null || amount < 1) {
                                return l10n.fieldInvalid;
                              }
                              return null;
                            },
                          ),
                          const SizedBox(height: 12),
                          Container(
                            padding: const EdgeInsets.symmetric(
                              horizontal: 12,
                              vertical: 8,
                            ),
                            decoration: BoxDecoration(
                              color: MqColors.cardBorder(isDark).withValues(
                                alpha: 0.4,
                              ),
                              borderRadius: BorderRadius.circular(8),
                            ),
                            child: Row(
                              children: [
                                Text(
                                  '${l10n.rechargeGatewayCodePreview}: ',
                                  style: Theme.of(context).textTheme.bodySmall,
                                ),
                                Expanded(
                                  child: Text(
                                    _gatewayCode,
                                    textDirection: TextDirection.ltr,
                                    style: Theme.of(context)
                                        .textTheme
                                        .bodySmall
                                        ?.copyWith(fontWeight: FontWeight.w700),
                                  ),
                                ),
                              ],
                            ),
                          ),
                          const SizedBox(height: 22),
                          FilledButton(
                            onPressed:
                                _loading || _success != null ? null : _submit,
                            child: _loading
                                ? const SizedBox(
                                    height: 24,
                                    width: 24,
                                    child: CircularProgressIndicator(
                                      strokeWidth: 2,
                                    ),
                                  )
                                : Text(l10n.rechargeSubmit),
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}