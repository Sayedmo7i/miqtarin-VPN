import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:intl/intl.dart' as intl;

import 'app_localizations_ar.dart';

// ignore_for_file: type=lint

/// Callers can lookup localized strings with an instance of AppLocalizations
/// returned by `AppLocalizations.of(context)`.
///
/// Applications need to include `AppLocalizations.delegate()` in their app's
/// `localizationDelegates` list, and the locales they support in the app's
/// `supportedLocales` list. For example:
///
/// ```dart
/// import 'l10n/app_localizations.dart';
///
/// return MaterialApp(
///   localizationsDelegates: AppLocalizations.localizationsDelegates,
///   supportedLocales: AppLocalizations.supportedLocales,
///   home: MyApplicationHome(),
/// );
/// ```
///
/// ## Update pubspec.yaml
///
/// Please make sure to update your pubspec.yaml to include the following
/// packages:
///
/// ```yaml
/// dependencies:
///   # Internationalization support.
///   flutter_localizations:
///     sdk: flutter
///   intl: any # Use the pinned version from flutter_localizations
///
///   # Rest of dependencies
/// ```
///
/// ## iOS Applications
///
/// iOS applications define key application metadata, including supported
/// locales, in an Info.plist file that is built into the application bundle.
/// To configure the locales supported by your app, you’ll need to edit this
/// file.
///
/// First, open your project’s ios/Runner.xcworkspace Xcode workspace file.
/// Then, in the Project Navigator, open the Info.plist file under the Runner
/// project’s Runner folder.
///
/// Next, select the Information Property List item, select Add Item from the
/// Editor menu, then select Localizations from the pop-up menu.
///
/// Select and expand the newly-created Localizations item then, for each
/// locale your application supports, add a new item and select the locale
/// you wish to add from the pop-up menu in the Value field. This list should
/// be consistent with the languages listed in the AppLocalizations.supportedLocales
/// property.
abstract class AppLocalizations {
  AppLocalizations(String locale)
    : localeName = intl.Intl.canonicalizedLocale(locale.toString());

  final String localeName;

  static AppLocalizations? of(BuildContext context) {
    return Localizations.of<AppLocalizations>(context, AppLocalizations);
  }

  static const LocalizationsDelegate<AppLocalizations> delegate =
      _AppLocalizationsDelegate();

  /// A list of this localizations delegate along with the default localizations
  /// delegates.
  ///
  /// Returns a list of localizations delegates containing this delegate along with
  /// GlobalMaterialLocalizations.delegate, GlobalCupertinoLocalizations.delegate,
  /// and GlobalWidgetsLocalizations.delegate.
  ///
  /// Additional delegates can be added by appending to this list in
  /// MaterialApp. This list does not have to be used at all if a custom list
  /// of delegates is preferred or required.
  static const List<LocalizationsDelegate<dynamic>> localizationsDelegates =
      <LocalizationsDelegate<dynamic>>[
        delegate,
        GlobalMaterialLocalizations.delegate,
        GlobalCupertinoLocalizations.delegate,
        GlobalWidgetsLocalizations.delegate,
      ];

  /// A list of this localizations delegate's supported locales.
  static const List<Locale> supportedLocales = <Locale>[Locale('ar')];

  /// No description provided for @appTitle.
  ///
  /// In ar, this message translates to:
  /// **'مُقْتَرِن VPN'**
  String get appTitle;

  /// No description provided for @loginTitle.
  ///
  /// In ar, this message translates to:
  /// **'تسجيل الدخول'**
  String get loginTitle;

  /// No description provided for @registerTitle.
  ///
  /// In ar, this message translates to:
  /// **'إنشاء حساب'**
  String get registerTitle;

  /// No description provided for @username.
  ///
  /// In ar, this message translates to:
  /// **'اسم المستخدم'**
  String get username;

  /// No description provided for @password.
  ///
  /// In ar, this message translates to:
  /// **'كلمة المرور'**
  String get password;

  /// No description provided for @passwordConfirmation.
  ///
  /// In ar, this message translates to:
  /// **'تأكيد كلمة المرور'**
  String get passwordConfirmation;

  /// No description provided for @loginAction.
  ///
  /// In ar, this message translates to:
  /// **'دخول'**
  String get loginAction;

  /// No description provided for @registerAction.
  ///
  /// In ar, this message translates to:
  /// **'تسجيل'**
  String get registerAction;

  /// No description provided for @noAccount.
  ///
  /// In ar, this message translates to:
  /// **'ليس لديك حساب؟'**
  String get noAccount;

  /// No description provided for @hasAccount.
  ///
  /// In ar, this message translates to:
  /// **'لديك حساب بالفعل؟'**
  String get hasAccount;

  /// No description provided for @goRegister.
  ///
  /// In ar, this message translates to:
  /// **'إنشاء حساب'**
  String get goRegister;

  /// No description provided for @goLogin.
  ///
  /// In ar, this message translates to:
  /// **'تسجيل الدخول'**
  String get goLogin;

  /// No description provided for @homeGreeting.
  ///
  /// In ar, this message translates to:
  /// **'مرحبًا'**
  String get homeGreeting;

  /// No description provided for @logout.
  ///
  /// In ar, this message translates to:
  /// **'خروج'**
  String get logout;

  /// No description provided for @fieldRequired.
  ///
  /// In ar, this message translates to:
  /// **'هذا الحقل مطلوب'**
  String get fieldRequired;

  /// No description provided for @fieldInvalid.
  ///
  /// In ar, this message translates to:
  /// **'قيمة غير صالحة'**
  String get fieldInvalid;

  /// No description provided for @authFailed.
  ///
  /// In ar, this message translates to:
  /// **'بيانات الدخول غير صحيحة'**
  String get authFailed;

  /// No description provided for @genericError.
  ///
  /// In ar, this message translates to:
  /// **'حدث خطأ، حاول مرة أخرى'**
  String get genericError;

  /// No description provided for @retry.
  ///
  /// In ar, this message translates to:
  /// **'إعادة المحاولة'**
  String get retry;

  /// No description provided for @cancel.
  ///
  /// In ar, this message translates to:
  /// **'إلغاء'**
  String get cancel;

  /// No description provided for @navWallet.
  ///
  /// In ar, this message translates to:
  /// **'المحفظة'**
  String get navWallet;

  /// No description provided for @navStore.
  ///
  /// In ar, this message translates to:
  /// **'المتجر'**
  String get navStore;

  /// No description provided for @navEntitlements.
  ///
  /// In ar, this message translates to:
  /// **'الاشتراكات'**
  String get navEntitlements;

  /// No description provided for @walletBalanceTitle.
  ///
  /// In ar, this message translates to:
  /// **'رصيد المحفظة'**
  String get walletBalanceTitle;

  /// No description provided for @walletLedgerTitle.
  ///
  /// In ar, this message translates to:
  /// **'ملخص الحركات'**
  String get walletLedgerTitle;

  /// No description provided for @walletLedgerSummary.
  ///
  /// In ar, this message translates to:
  /// **'تُسجَّل الإضافات عند اعتماد الشحن، وتُخصم عند شراء باقة من المتجر.'**
  String get walletLedgerSummary;

  /// No description provided for @ledgerCreditHint.
  ///
  /// In ar, this message translates to:
  /// **'إضافة: شحن معتمد عبر فودافون كاش أو إنستاباي'**
  String get ledgerCreditHint;

  /// No description provided for @ledgerDebitHint.
  ///
  /// In ar, this message translates to:
  /// **'خصم: شراء باقة VPN من المتجر'**
  String get ledgerDebitHint;

  /// No description provided for @rechargeAction.
  ///
  /// In ar, this message translates to:
  /// **'شحن الرصيد'**
  String get rechargeAction;

  /// No description provided for @rechargeTitle.
  ///
  /// In ar, this message translates to:
  /// **'طلب شحن'**
  String get rechargeTitle;

  /// No description provided for @rechargeIntro.
  ///
  /// In ar, this message translates to:
  /// **'حوّل المبلغ من محفظتك أو إنستاباي، ثم أرسل بيانات التحويل. إذا وصلت رسالة الدفع مسبقًا قد يُعتمد الطلب فورًا.'**
  String get rechargeIntro;

  /// No description provided for @rechargeGateway.
  ///
  /// In ar, this message translates to:
  /// **'وسيلة الدفع'**
  String get rechargeGateway;

  /// No description provided for @gatewayVodafone.
  ///
  /// In ar, this message translates to:
  /// **'فودافون كاش'**
  String get gatewayVodafone;

  /// No description provided for @gatewayInstapay.
  ///
  /// In ar, this message translates to:
  /// **'إنستاباي'**
  String get gatewayInstapay;

  /// No description provided for @rechargeGatewayId.
  ///
  /// In ar, this message translates to:
  /// **'رقم بوابة الدفع'**
  String get rechargeGatewayId;

  /// No description provided for @rechargeGatewayIdHint.
  ///
  /// In ar, this message translates to:
  /// **'يأتي من الإدارة (مثال: 1)'**
  String get rechargeGatewayIdHint;

  /// No description provided for @rechargeSenderPhone.
  ///
  /// In ar, this message translates to:
  /// **'رقم المحفظة المُرسِل'**
  String get rechargeSenderPhone;

  /// No description provided for @rechargePhoneInvalid.
  ///
  /// In ar, this message translates to:
  /// **'أدخل رقمًا مصريًا بصيغة 01xxxxxxxxx'**
  String get rechargePhoneInvalid;

  /// No description provided for @rechargeAmount.
  ///
  /// In ar, this message translates to:
  /// **'المبلغ'**
  String get rechargeAmount;

  /// No description provided for @rechargeGatewayCodePreview.
  ///
  /// In ar, this message translates to:
  /// **'كود البوابة'**
  String get rechargeGatewayCodePreview;

  /// No description provided for @rechargeSubmit.
  ///
  /// In ar, this message translates to:
  /// **'إرسال طلب الشحن'**
  String get rechargeSubmit;

  /// No description provided for @rechargeApproved.
  ///
  /// In ar, this message translates to:
  /// **'تم اعتماد شحن {amount} جنيه'**
  String rechargeApproved(int amount);

  /// No description provided for @rechargePending.
  ///
  /// In ar, this message translates to:
  /// **'طلب شحن {amount} جنيه قيد المراجعة'**
  String rechargePending(int amount);

  /// No description provided for @backToWallet.
  ///
  /// In ar, this message translates to:
  /// **'العودة للمحفظة'**
  String get backToWallet;

  /// No description provided for @storeEmpty.
  ///
  /// In ar, this message translates to:
  /// **'لا توجد باقات متاحة حاليًا'**
  String get storeEmpty;

  /// No description provided for @packageDays.
  ///
  /// In ar, this message translates to:
  /// **'{days} يوم'**
  String packageDays(int days);

  /// No description provided for @packageTraffic.
  ///
  /// In ar, this message translates to:
  /// **'{gb} جيجا'**
  String packageTraffic(int gb);

  /// No description provided for @packageDevices.
  ///
  /// In ar, this message translates to:
  /// **'{count} جهاز'**
  String packageDevices(int count);

  /// No description provided for @purchaseAction.
  ///
  /// In ar, this message translates to:
  /// **'شراء'**
  String get purchaseAction;

  /// No description provided for @purchaseConfirmTitle.
  ///
  /// In ar, this message translates to:
  /// **'تأكيد الشراء'**
  String get purchaseConfirmTitle;

  /// No description provided for @purchaseConfirmBody.
  ///
  /// In ar, this message translates to:
  /// **'شراء «{name}» مقابل {price} جنيه؟'**
  String purchaseConfirmBody(String name, int price);

  /// No description provided for @purchaseActive.
  ///
  /// In ar, this message translates to:
  /// **'تم تفعيل الباقة'**
  String get purchaseActive;

  /// No description provided for @purchaseQueued.
  ///
  /// In ar, this message translates to:
  /// **'الباقة في قائمة الانتظار (الترتيب {position})'**
  String purchaseQueued(int position);

  /// No description provided for @entitlementsActiveTitle.
  ///
  /// In ar, this message translates to:
  /// **'اشتراك نشط'**
  String get entitlementsActiveTitle;

  /// No description provided for @entitlementsQueuedTitle.
  ///
  /// In ar, this message translates to:
  /// **'في الانتظار'**
  String get entitlementsQueuedTitle;

  /// No description provided for @entitlementsActiveEmpty.
  ///
  /// In ar, this message translates to:
  /// **'لا يوجد اشتراك نشط'**
  String get entitlementsActiveEmpty;

  /// No description provided for @entitlementsQueuedEmpty.
  ///
  /// In ar, this message translates to:
  /// **'لا توجد باقات في الانتظار'**
  String get entitlementsQueuedEmpty;

  /// No description provided for @statusActive.
  ///
  /// In ar, this message translates to:
  /// **'نشط'**
  String get statusActive;

  /// No description provided for @statusQueued.
  ///
  /// In ar, this message translates to:
  /// **'انتظار'**
  String get statusQueued;

  /// No description provided for @entitlementDuration.
  ///
  /// In ar, this message translates to:
  /// **'المدة: {days} يوم'**
  String entitlementDuration(int days);

  /// No description provided for @entitlementEndsAt.
  ///
  /// In ar, this message translates to:
  /// **'ينتهي: {endsAt}'**
  String entitlementEndsAt(String endsAt);

  /// No description provided for @entitlementQueuePosition.
  ///
  /// In ar, this message translates to:
  /// **'ترتيب الانتظار: {position}'**
  String entitlementQueuePosition(int position);

  /// No description provided for @exportProfileAction.
  ///
  /// In ar, this message translates to:
  /// **'نسخ رابط iOS / عميل خارجي'**
  String get exportProfileAction;

  /// No description provided for @exportProfileShare.
  ///
  /// In ar, this message translates to:
  /// **'مشاركة الرابط'**
  String get exportProfileShare;

  /// No description provided for @exportProfileWarningTitle.
  ///
  /// In ar, this message translates to:
  /// **'مسار بديل (iOS)'**
  String get exportProfileWarningTitle;

  /// No description provided for @exportProfileWarningBody.
  ///
  /// In ar, this message translates to:
  /// **'هذا الرابط لتطبيقات مثل v2raytun على iOS أو أنظمة لا تدعم الاتصال داخل التطبيق. على أندرويد وويندوز استخدم «اتصال» من التطبيق — هذا هو المسار الأساسي.'**
  String get exportProfileWarningBody;

  /// No description provided for @exportProfileConfirm.
  ///
  /// In ar, this message translates to:
  /// **'نسخ الرابط'**
  String get exportProfileConfirm;

  /// No description provided for @exportProfileCopied.
  ///
  /// In ar, this message translates to:
  /// **'تم نسخ رابط التصدير'**
  String get exportProfileCopied;

  /// No description provided for @exportProfileFailed.
  ///
  /// In ar, this message translates to:
  /// **'تعذّر جلب رابط التصدير'**
  String get exportProfileFailed;

  /// No description provided for @navConnect.
  ///
  /// In ar, this message translates to:
  /// **'اتصال'**
  String get navConnect;

  /// No description provided for @connectTitle.
  ///
  /// In ar, this message translates to:
  /// **'اتصال VPN'**
  String get connectTitle;

  /// No description provided for @connectSubtitle.
  ///
  /// In ar, this message translates to:
  /// **'يستخدم اشتراكك النشط تلقائيًا — بدون لصق رابط VLESS.'**
  String get connectSubtitle;

  /// No description provided for @connectAction.
  ///
  /// In ar, this message translates to:
  /// **'اتصال'**
  String get connectAction;

  /// No description provided for @disconnectAction.
  ///
  /// In ar, this message translates to:
  /// **'قطع الاتصال'**
  String get disconnectAction;

  /// No description provided for @connectStatusConnected.
  ///
  /// In ar, this message translates to:
  /// **'متصل'**
  String get connectStatusConnected;

  /// No description provided for @connectStatusDisconnected.
  ///
  /// In ar, this message translates to:
  /// **'غير متصل'**
  String get connectStatusDisconnected;

  /// No description provided for @connectStatusConnecting.
  ///
  /// In ar, this message translates to:
  /// **'جارٍ الاتصال…'**
  String get connectStatusConnecting;

  /// No description provided for @connectStatusDisconnecting.
  ///
  /// In ar, this message translates to:
  /// **'جارٍ قطع الاتصال…'**
  String get connectStatusDisconnecting;

  /// No description provided for @connectUnsupportedPlatform.
  ///
  /// In ar, this message translates to:
  /// **'الاتصال داخل التطبيق متاح على أندرويد وويندوز فقط'**
  String get connectUnsupportedPlatform;

  /// No description provided for @passwordMismatch.
  ///
  /// In ar, this message translates to:
  /// **'كلمتا المرور غير متطابقتين'**
  String get passwordMismatch;

  /// No description provided for @passwordMinLength.
  ///
  /// In ar, this message translates to:
  /// **'كلمة المرور يجب أن تكون 8 أحرف على الأقل'**
  String get passwordMinLength;

  /// No description provided for @showPassword.
  ///
  /// In ar, this message translates to:
  /// **'إظهار كلمة المرور'**
  String get showPassword;

  /// No description provided for @hidePassword.
  ///
  /// In ar, this message translates to:
  /// **'إخفاء كلمة المرور'**
  String get hidePassword;

  /// No description provided for @themeToggleLabel.
  ///
  /// In ar, this message translates to:
  /// **'تبديل المظهر'**
  String get themeToggleLabel;

  /// No description provided for @welcomeBackSubtitle.
  ///
  /// In ar, this message translates to:
  /// **'سجّل دخولك للاتصال أو متابعة رصيدك واشتراكك'**
  String get welcomeBackSubtitle;

  /// No description provided for @createAccountSubtitle.
  ///
  /// In ar, this message translates to:
  /// **'أنشئ حسابًا جديدًا لإدارة رصيدك وباقات الاتصال'**
  String get createAccountSubtitle;

  /// No description provided for @activeSubscriptionLabel.
  ///
  /// In ar, this message translates to:
  /// **'الاشتراك النشط'**
  String get activeSubscriptionLabel;

  /// No description provided for @noActiveSubscriptionTitle.
  ///
  /// In ar, this message translates to:
  /// **'لا يوجد اشتراك نشط حاليًا'**
  String get noActiveSubscriptionTitle;

  /// No description provided for @noActiveSubscriptionCta.
  ///
  /// In ar, this message translates to:
  /// **'اختر باقة من المتجر'**
  String get noActiveSubscriptionCta;

  /// No description provided for @trafficQuotaUsage.
  ///
  /// In ar, this message translates to:
  /// **'{used} من {total} جيجا'**
  String trafficQuotaUsage(String used, int total);

  /// No description provided for @trafficExhaustedLabel.
  ///
  /// In ar, this message translates to:
  /// **'تم استهلاك الحصة'**
  String get trafficExhaustedLabel;

  /// No description provided for @quickAmountsLabel.
  ///
  /// In ar, this message translates to:
  /// **'مبالغ سريعة'**
  String get quickAmountsLabel;

  /// No description provided for @amountChipEgp.
  ///
  /// In ar, this message translates to:
  /// **'{amount} ج.م'**
  String amountChipEgp(int amount);

  /// No description provided for @gatewayVodafoneHint.
  ///
  /// In ar, this message translates to:
  /// **'حوّل المبلغ من محفظتك ثم أدخل رقم المحفظة المُرسِل والمبلغ'**
  String get gatewayVodafoneHint;

  /// No description provided for @gatewayInstapayHint.
  ///
  /// In ar, this message translates to:
  /// **'حوّل عبر إنستاباي ثم أدخل رقم الهاتف المرتبط والمبلغ'**
  String get gatewayInstapayHint;

  /// No description provided for @connectSecureBanner.
  ///
  /// In ar, this message translates to:
  /// **'اتصال sing-box مشفّر ومربوط باشتراكك النشط'**
  String get connectSecureBanner;
}

class _AppLocalizationsDelegate
    extends LocalizationsDelegate<AppLocalizations> {
  const _AppLocalizationsDelegate();

  @override
  Future<AppLocalizations> load(Locale locale) {
    return SynchronousFuture<AppLocalizations>(lookupAppLocalizations(locale));
  }

  @override
  bool isSupported(Locale locale) =>
      <String>['ar'].contains(locale.languageCode);

  @override
  bool shouldReload(_AppLocalizationsDelegate old) => false;
}

AppLocalizations lookupAppLocalizations(Locale locale) {
  // Lookup logic when only language code is specified.
  switch (locale.languageCode) {
    case 'ar':
      return AppLocalizationsAr();
  }

  throw FlutterError(
    'AppLocalizations.delegate failed to load unsupported locale "$locale". This is likely '
    'an issue with the localizations generation tool. Please file an issue '
    'on GitHub with a reproducible sample app and the gen-l10n configuration '
    'that was used.',
  );
}
