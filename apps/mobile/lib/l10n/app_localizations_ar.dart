// ignore: unused_import
import 'package:intl/intl.dart' as intl;

import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Arabic (`ar`).
class AppLocalizationsAr extends AppLocalizations {
  AppLocalizationsAr([String locale = 'ar']) : super(locale);

  @override
  String get appTitle => 'مُقْتَرِن VPN';

  @override
  String get loginTitle => 'تسجيل الدخول';

  @override
  String get registerTitle => 'إنشاء حساب';

  @override
  String get username => 'اسم المستخدم';

  @override
  String get password => 'كلمة المرور';

  @override
  String get passwordConfirmation => 'تأكيد كلمة المرور';

  @override
  String get loginAction => 'دخول';

  @override
  String get registerAction => 'تسجيل';

  @override
  String get noAccount => 'ليس لديك حساب؟';

  @override
  String get hasAccount => 'لديك حساب بالفعل؟';

  @override
  String get goRegister => 'إنشاء حساب';

  @override
  String get goLogin => 'تسجيل الدخول';

  @override
  String get homeGreeting => 'مرحبًا';

  @override
  String get logout => 'خروج';

  @override
  String get fieldRequired => 'هذا الحقل مطلوب';

  @override
  String get fieldInvalid => 'قيمة غير صالحة';

  @override
  String get authFailed => 'بيانات الدخول غير صحيحة';

  @override
  String get genericError => 'حدث خطأ، حاول مرة أخرى';

  @override
  String get retry => 'إعادة المحاولة';

  @override
  String get cancel => 'إلغاء';

  @override
  String get navWallet => 'المحفظة';

  @override
  String get navStore => 'المتجر';

  @override
  String get navEntitlements => 'الاشتراكات';

  @override
  String get walletBalanceTitle => 'رصيد المحفظة';

  @override
  String get walletLedgerTitle => 'ملخص الحركات';

  @override
  String get walletLedgerSummary =>
      'تُسجَّل الإضافات عند اعتماد الشحن، وتُخصم عند شراء باقة من المتجر.';

  @override
  String get ledgerCreditHint => 'إضافة: شحن معتمد عبر فودافون كاش أو إنستاباي';

  @override
  String get ledgerDebitHint => 'خصم: شراء باقة VPN من المتجر';

  @override
  String get rechargeAction => 'شحن الرصيد';

  @override
  String get rechargeTitle => 'طلب شحن';

  @override
  String get rechargeIntro =>
      'حوّل المبلغ من محفظتك أو إنستاباي، ثم أرسل بيانات التحويل. إذا وصلت رسالة الدفع مسبقًا قد يُعتمد الطلب فورًا.';

  @override
  String get rechargeGateway => 'وسيلة الدفع';

  @override
  String get gatewayVodafone => 'فودافون كاش';

  @override
  String get gatewayInstapay => 'إنستاباي';

  @override
  String get rechargeGatewayId => 'رقم بوابة الدفع';

  @override
  String get rechargeGatewayIdHint => 'يأتي من الإدارة (مثال: 1)';

  @override
  String get rechargeSenderPhone => 'رقم المحفظة المُرسِل';

  @override
  String get rechargePhoneInvalid => 'أدخل رقمًا مصريًا بصيغة 01xxxxxxxxx';

  @override
  String get rechargeAmount => 'المبلغ';

  @override
  String get rechargeGatewayCodePreview => 'كود البوابة';

  @override
  String get rechargeSubmit => 'إرسال طلب الشحن';

  @override
  String rechargeApproved(int amount) {
    return 'تم اعتماد شحن $amount جنيه';
  }

  @override
  String rechargePending(int amount) {
    return 'طلب شحن $amount جنيه قيد المراجعة';
  }

  @override
  String get backToWallet => 'العودة للمحفظة';

  @override
  String get storeEmpty => 'لا توجد باقات متاحة حاليًا';

  @override
  String packageDays(int days) {
    return '$days يوم';
  }

  @override
  String packageTraffic(int gb) {
    return '$gb جيجا';
  }

  @override
  String packageDevices(int count) {
    return '$count جهاز';
  }

  @override
  String get purchaseAction => 'شراء';

  @override
  String get purchaseConfirmTitle => 'تأكيد الشراء';

  @override
  String purchaseConfirmBody(String name, int price) {
    return 'شراء «$name» مقابل $price جنيه؟';
  }

  @override
  String get purchaseActive => 'تم تفعيل الباقة';

  @override
  String purchaseQueued(int position) {
    return 'الباقة في قائمة الانتظار (الترتيب $position)';
  }

  @override
  String get entitlementsActiveTitle => 'اشتراك نشط';

  @override
  String get entitlementsQueuedTitle => 'في الانتظار';

  @override
  String get entitlementsActiveEmpty => 'لا يوجد اشتراك نشط';

  @override
  String get entitlementsQueuedEmpty => 'لا توجد باقات في الانتظار';

  @override
  String get statusActive => 'نشط';

  @override
  String get statusQueued => 'انتظار';

  @override
  String entitlementDuration(int days) {
    return 'المدة: $days يوم';
  }

  @override
  String entitlementEndsAt(String endsAt) {
    return 'ينتهي: $endsAt';
  }

  @override
  String entitlementQueuePosition(int position) {
    return 'ترتيب الانتظار: $position';
  }

  @override
  String get exportProfileAction => 'نسخ رابط iOS / عميل خارجي';

  @override
  String get exportProfileShare => 'مشاركة الرابط';

  @override
  String get exportProfileWarningTitle => 'مسار بديل (iOS)';

  @override
  String get exportProfileWarningBody =>
      'هذا الرابط لتطبيقات مثل v2raytun على iOS أو أنظمة لا تدعم الاتصال داخل التطبيق. على أندرويد وويندوز استخدم «اتصال» من التطبيق — هذا هو المسار الأساسي.';

  @override
  String get exportProfileConfirm => 'نسخ الرابط';

  @override
  String get exportProfileCopied => 'تم نسخ رابط التصدير';

  @override
  String get exportProfileFailed => 'تعذّر جلب رابط التصدير';

  @override
  String get navConnect => 'اتصال';

  @override
  String get connectTitle => 'اتصال VPN';

  @override
  String get connectSubtitle =>
      'يستخدم اشتراكك النشط تلقائيًا — بدون لصق رابط VLESS.';

  @override
  String get connectAction => 'اتصال';

  @override
  String get disconnectAction => 'قطع الاتصال';

  @override
  String get connectStatusConnected => 'متصل';

  @override
  String get connectStatusDisconnected => 'غير متصل';

  @override
  String get connectStatusConnecting => 'جارٍ الاتصال…';

  @override
  String get connectStatusDisconnecting => 'جارٍ قطع الاتصال…';

  @override
  String get connectUnsupportedPlatform =>
      'الاتصال داخل التطبيق متاح على أندرويد وويندوز فقط';

  @override
  String get passwordMismatch => 'كلمتا المرور غير متطابقتين';

  @override
  String get passwordMinLength => 'كلمة المرور يجب أن تكون 8 أحرف على الأقل';

  @override
  String get showPassword => 'إظهار كلمة المرور';

  @override
  String get hidePassword => 'إخفاء كلمة المرور';

  @override
  String get themeToggleLabel => 'تبديل المظهر';

  @override
  String get welcomeBackSubtitle =>
      'سجّل دخولك للاتصال أو متابعة رصيدك واشتراكك';

  @override
  String get createAccountSubtitle =>
      'أنشئ حسابًا جديدًا لإدارة رصيدك وباقات الاتصال';

  @override
  String get activeSubscriptionLabel => 'الاشتراك النشط';

  @override
  String get noActiveSubscriptionTitle => 'لا يوجد اشتراك نشط حاليًا';

  @override
  String get noActiveSubscriptionCta => 'اختر باقة من المتجر';

  @override
  String trafficQuotaUsage(String used, int total) {
    return '$used من $total جيجا';
  }

  @override
  String get trafficExhaustedLabel => 'تم استهلاك الحصة';

  @override
  String get quickAmountsLabel => 'مبالغ سريعة';

  @override
  String amountChipEgp(int amount) {
    return '$amount ج.م';
  }

  @override
  String get gatewayVodafoneHint =>
      'حوّل المبلغ من محفظتك ثم أدخل رقم المحفظة المُرسِل والمبلغ';

  @override
  String get gatewayInstapayHint =>
      'حوّل عبر إنستاباي ثم أدخل رقم الهاتف المرتبط والمبلغ';

  @override
  String get connectSecureBanner =>
      'اتصال sing-box مشفّر ومربوط باشتراكك النشط';
}
