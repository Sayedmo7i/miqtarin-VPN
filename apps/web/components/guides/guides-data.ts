export type DeviceTag = "Android" | "Windows" | "iOS" | "NetMod";

export interface GuideSummary {
  slug: string;
  href: `/guides/${string}`;
  title: string;
  shortTitle: string;
  description: string;
  readTimeMinutes: number;
  devices: readonly DeviceTag[];
  highlights: readonly string[];
}

export interface FaqEntry {
  id: string;
  category: "payment" | "devices" | "security";
  categoryLabel: string;
  question: string;
  answer: string;
  relatedHref?: string;
  relatedLabel?: string;
}

export const DEVICE_FILTER_OPTIONS: readonly {
  id: "all" | DeviceTag;
  label: string;
  hint: string;
}[] = [
  { id: "all", label: "الكل", hint: "عرض كل الأدلة" },
  { id: "Android", label: "Android", hint: "تطبيق أندرويد وVpnService" },
  { id: "Windows", label: "Windows", hint: "تطبيق ويندوز وNetMod" },
  { id: "iOS", label: "iOS", hint: "v2raytun وStreisand" },
  { id: "NetMod", label: "NetMod", hint: "استيراد Export Profile" },
] as const;

export const GUIDES_CATALOG: readonly GuideSummary[] = [
  {
    slug: "vodafone-instapay",
    href: "/guides/vodafone-instapay",
    title: "شحن المحفظة عبر فودافون كاش وإنستاباي + التطبيق",
    shortTitle: "فودافون كاش وإنستاباي",
    description:
      "خطوة بخطوة من إرسال التحويل بالجنيه المصري إلى توثيق الطلب عبر SMS Bridge أو مراجعة الإدارة، ثم تفعيل الاتصال على Android وWindows.",
    readTimeMinutes: 4,
    devices: ["Android", "Windows"],
    highlights: [
      "تأكيد أوتوماتيكي عبر SMS Bridge في دقائق",
      "مراجعة يدوية بديلة من بوابة الإدارة عند الحاجة",
      "تشغيل التطبيق الرسمي لـ Android وWindows مباشرة",
    ],
  },
  {
    slug: "export-profile-ios",
    href: "/guides/export-profile-ios",
    title: "استيراد ملف التصدير (iOS / NetMod) وحدود الأجهزة المتزامنة",
    shortTitle: "iOS وNetMod وحدود الأجهزة",
    description:
      "استخرج رابط Export Profile أو رمز QR من بوابة العميل، واستورده داخل v2raytun أو Streisand أو NetMod، وافهم كيف يعمل حد الأجهزة وطابور الباقات.",
    readTimeMinutes: 5,
    devices: ["iOS", "NetMod", "Android", "Windows"],
    highlights: [
      "استيراد بضغطة واحدة أو QR عبر v2raytun / Streisand / NetMod",
      "شرح concurrent_connection_limit وحماية الجلسة",
      "كيف تصطف الباقة التالية في حالة queued تلقائياً",
    ],
  },
  {
    slug: "verify-download",
    href: "/guides/verify-download",
    title: "التحقق من ملفات التحميل الرسمية ببصمة SHA-256",
    shortTitle: "التحقق ببصمة SHA-256",
    description:
      "أوامر جاهزة للنسخ على Linux وmacOS وWindows للتحقق من سلامة ملف APK أو مثبت Windows قبل التثبيت ومنع أي تعديل وسيط.",
    readTimeMinutes: 3,
    devices: ["Android", "Windows"],
    highlights: [
      "أوامر جاهزة لـ sha256sum وshasum وPowerShell وcertutil",
      "مطابقة البصمة حرفاً بحرف مع مركز التحميل الرسمي",
      "ما العمل إذا ظهرت بصمة مختلفة",
    ],
  },
  {
    slug: "faq",
    href: "/guides/faq",
    title: "الأسئلة الشائعة والدعم السريع",
    shortTitle: "الأسئلة الشائعة",
    description:
      "إجابات مباشرة على أشهر أسئلة الشحن بالجنيه المصري، كود واتساب OTP، حد الأجهزة المتزامنة، وتبديل الباقات في الطابور.",
    readTimeMinutes: 3,
    devices: ["Android", "Windows", "iOS", "NetMod"],
    highlights: [
      "استلام كود التحقق عبر WhatsApp OTP",
      "متى يبدأ احتساب أيام الباقة المشتراة في الطابور",
      "نقل الباقة أو استخدام Export Profile على جهاز إضافي",
    ],
  },
] as const;

export const FAQ_ENTRIES: readonly FaqEntry[] = [
  {
    id: "vodafone-credit-time",
    category: "payment",
    categoryLabel: "الدفع والمحفظة",
    question: "بياخد قد إيه شحن فودافون كاش أو إنستاباي عشان ينزل في المحفظة؟",
    answer:
      "بعد ما تبعت التحويل من محفظتك أو تطبيق إنستاباي، سجل اسم المحوّل والمبلغ في صفحة بوابة العميل. أول ما رسالة التأكيد البنكي أو SMS المحفظة توصل لجهاز الاستقبال، نظام SMS Bridge بيطابق المبلغ والبيانات ويضيف الرصيد بالجنيه المصري تلقائياً خلال ثوانٍ إلى بضع دقائق. لو الرسالة اتأخرت، طلبك بيفضل ظاهر بحالة pending وتقدر الإدارة تعتمده يدوياً من لوحة المتابعة.",
    relatedHref: "/guides/vodafone-instapay",
    relatedLabel: "دليل الشحن الكامل",
  },
  {
    id: "sms-mismatch",
    category: "payment",
    categoryLabel: "الدفع والمحفظة",
    question: "ماذا يحدث لو كتبت المبلغ أو اسم التحويل بشكل مختلف عن رسالة التحويل؟",
    answer:
      "طلب الشحن يظل في حالة قيد المراجعة ولا يتم خصم أي رصيد. أنشئ طلباً بالرقم الصحيح أو تواصل مع الدعم مرفقاً رقم الطلب ليتم مطابقة التحويل واعتماده يدوياً بأمان.",
  },
  {
    id: "export-profile-platforms",
    category: "devices",
    categoryLabel: "التوصيل والأجهزة",
    question: "هل iOS له تطبيق مخصص أم أستخدم Export Profile؟",
    answer:
      "أجهزة Android وWindows لها تطبيقات MUQTAREN الأصلية المرفوعة في مركز التحميل وتعمل بضغطة واحدة. أما أجهزة iPhone وiPad وكذلك تطبيق NetMod على سطح المكتب فتعتمد على رابط Export Profile أو رمز QR الذي تستخرجه مباشرة من بوابة العميل لاستيراده في v2raytun أو Streisand أو NetMod.",
    relatedHref: "/guides/export-profile-ios",
    relatedLabel: "خطوات iOS وNetMod",
  },
  {
    id: "concurrent-devices",
    category: "devices",
    categoryLabel: "التوصيل والأجهزة",
    question: "يعني إيه حد الأجهزة المتزامنة (concurrent_connection_limit)؟",
    answer:
      "كل باقة تحدد الحد الأقصى للأجهزة المتصلة في نفس اللحظة (مثلاً جهازان أو 3 أجهزة معاً). تقدر تجهز حسابك أو رابط Export Profile على أكثر من جهاز، ولكن عدد الأجهزة النشطة على النفق في الوقت نفسه لا يتجاوز حد الباقة لضمان ثبات السرعة وحماية الحساب من المشاركة العشوائية.",
  },
  {
    id: "queued-entitlement",
    category: "devices",
    categoryLabel: "التوصيل والأجهزة",
    question: "لو اشتريت باقة جديدة وأنا عندي باقة شغالة حالياً، هل الأيام بتضيع؟",
    answer:
      "لا تضيع. الباقة الجديدة تدخل تلقائياً في الطابور بحالة queued ولا يبدأ عداد أيامها أو استهلاك الجيجابايت إلا لحظة انتهاء مدة أو سعة الباقة النشطة الحالية.",
  },
  {
    id: "sha256-why",
    category: "security",
    categoryLabel: "الأمان والتحقق",
    question: "ليه مهم أتحقق من بصمة SHA-256 قبل تثبيت التطبيق؟",
    answer:
      "مطابقة SHA-256 تضمن إن ملف APK أو مثبت Windows اللي وصل جهازك مطابق بنسبة 100% للنسخة الرسمية الموقّعة على خادم مُقْتَرِن دون أي تلف في التحميل أو تعديل غير مصرح به.",
    relatedHref: "/guides/verify-download",
    relatedLabel: "أوامر فحص SHA-256",
  },
  {
    id: "whatsapp-otp",
    category: "security",
    categoryLabel: "الأمان والتحقق",
    question: "ازاي بيشتغل رمز التحقق عبر واتساب OTP وإيه لازمته؟",
    answer:
      "عند التسجيل أو ربط رقمك المصري (مثل 010/011/012/015)، بنرسل رمز تأكيد لمرة واحدة عبر جلسة Wasender الرسمية على واتساب. ده بيحمي حسابك ومشترياتك وبيربط تنبيهات الشحن وتجديد الباقات برقمك الموثق فقط.",
  },
  {
    id: "session-security",
    category: "security",
    categoryLabel: "الأمان والتحقق",
    question: "هل مفاتيح الجلسة بتتخزن في المتصفح؟",
    answer:
      "لا. بوابة الويب في مُقْتَرِن بتستخدم جلسة BFF مشفرة داخل ملف تعريف ارتباط HttpOnly آمن، ولا تخزّن رموز الوصول داخل localStorage أو sessionStorage أبداً.",
  },
] as const;
