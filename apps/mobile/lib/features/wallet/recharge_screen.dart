import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';
import 'package:muqtaren_vpn/l10n/app_localizations.dart';

import '../../core/api/api_exception.dart';
import '../../core/api/customer_api.dart';

class RechargeScreen extends StatefulWidget {
  const RechargeScreen({super.key, required this.customerApi});

  final CustomerApi customerApi;

  @override
  State<RechargeScreen> createState() => _RechargeScreenState();
}

class _RechargeScreenState extends State<RechargeScreen> {
  final _formKey = GlobalKey<FormState>();
  final _amountController = TextEditingController();
  final _phoneController = TextEditingController();
  final _gatewayIdController = TextEditingController(text: '1');

  String _gatewayKind = 'vodafone_cash';
  bool _loading = false;
  String? _error;
  String? _success;

  @override
  void dispose() {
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

    return Scaffold(
      appBar: AppBar(
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: _loading ? null : () => context.pop(true),
        ),
        title: Text(l10n.rechargeTitle),
      ),
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24),
        child: Form(
          key: _formKey,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Text(
                l10n.rechargeIntro,
                style: Theme.of(context).textTheme.bodyMedium,
              ),
              const SizedBox(height: 20),
              if (_error != null) ...[
                Text(
                  _error!,
                  style: TextStyle(color: Theme.of(context).colorScheme.error),
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 12),
              ],
              if (_success != null) ...[
                Text(
                  _success!,
                  style: TextStyle(color: Theme.of(context).colorScheme.secondary),
                  textAlign: TextAlign.center,
                ),
                const SizedBox(height: 12),
                FilledButton(
                  onPressed: () => context.pop(true),
                  child: Text(l10n.backToWallet),
                ),
                const SizedBox(height: 12),
              ],
              DropdownButtonFormField<String>(
                initialValue: _gatewayKind,
                decoration: InputDecoration(labelText: l10n.rechargeGateway),
                items: [
                  DropdownMenuItem(
                    value: 'vodafone_cash',
                    child: Text(l10n.gatewayVodafone),
                  ),
                  DropdownMenuItem(
                    value: 'instapay',
                    child: Text(l10n.gatewayInstapay),
                  ),
                ],
                onChanged: _loading
                    ? null
                    : (v) {
                        if (v != null) setState(() => _gatewayKind = v);
                      },
              ),
              const SizedBox(height: 12),
              TextFormField(
                controller: _gatewayIdController,
                keyboardType: TextInputType.number,
                inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                decoration: InputDecoration(
                  labelText: l10n.rechargeGatewayId,
                  helperText: l10n.rechargeGatewayIdHint,
                ),
                validator: (v) {
                  if (v == null || v.trim().isEmpty) return l10n.fieldRequired;
                  final id = int.tryParse(v.trim());
                  if (id == null || id < 1) return l10n.fieldInvalid;
                  return null;
                },
              ),
              const SizedBox(height: 12),
              TextFormField(
                controller: _phoneController,
                keyboardType: TextInputType.phone,
                inputFormatters: [
                  FilteringTextInputFormatter.allow(RegExp(r'0-9')),
                ],
                decoration: InputDecoration(
                  labelText: l10n.rechargeSenderPhone,
                  hintText: '01012345678',
                ),
                validator: (v) {
                  if (v == null || v.isEmpty) return l10n.fieldRequired;
                  if (!RegExp(r'^01\d{9}$').hasMatch(v)) {
                    return l10n.rechargePhoneInvalid;
                  }
                  return null;
                },
              ),
              const SizedBox(height: 12),
              TextFormField(
                controller: _amountController,
                keyboardType: TextInputType.number,
                inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                decoration: InputDecoration(
                  labelText: l10n.rechargeAmount,
                  suffixText: 'EGP',
                ),
                validator: (v) {
                  if (v == null || v.trim().isEmpty) return l10n.fieldRequired;
                  final amount = int.tryParse(v.trim());
                  if (amount == null || amount < 1) return l10n.fieldInvalid;
                  return null;
                },
              ),
              const SizedBox(height: 8),
              Text(
                '${l10n.rechargeGatewayCodePreview}: $_gatewayCode',
                style: Theme.of(context).textTheme.bodySmall,
              ),
              const SizedBox(height: 24),
              FilledButton(
                onPressed: _loading || _success != null ? null : _submit,
                child: _loading
                    ? const SizedBox(
                        height: 24,
                        width: 24,
                        child: CircularProgressIndicator(strokeWidth: 2),
                      )
                    : Text(l10n.rechargeSubmit),
              ),
            ],
          ),
        ),
      ),
    );
  }
}