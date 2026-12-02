import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  CreditCard,
  Monitor,
  Smartphone,
  Wallet,
} from "lucide-react";
import {
  GuideArticleShell,
  type TocSection,
} from "@/components/guides/guide-article-shell";
import { StepTrack, type StepTrackItem } from "@/components/motion/step-track";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "شحن فودافون كاش وإنستاباي وتشغيل التطبيق",
  description:
    "دليل خطوة بخطوة لشحن محفظتك بالجنيه المصري عبر فودافون كاش وإنستاباي وتفعيل الاتصال على تطبيق Android وWindows.",
  alternates: {
    canonical: "/guides/vodafone-instapay",
  },
};

const TOC: readonly TocSection[] = [
  { id: "flow-timeline", label: "مسار الشحن التلقائي عبر SMS Bridge" },
  { id: "transfer-steps", label: "خطوات التحويل وإرسال الطلب" },
  { id: "connect-apps", label: "تشغيل التطبيق على Android وWindows" },
  { id: "troubleshooting", label: "لو الرصيد اتأخر أو المبلغ مختلف" },
] as const;

const TOPUP_STEPS: StepTrackItem[] = [
  {
    id: "transfer",
    title: "1. حوّل المبلغ بالجنيه المصري",
    subtitle: "فودافون كاش أو إنستاباي إلى الرقم الظاهر داخل بوابة العميل.",
    meta: "EGP",
    state: "completed",
    badge: "من الموبايل",
  },
  {
    id: "submit-request",
    title: "2. سجّل طلب الشحن في بوابة العميل",
    subtitle: "اكتب نفس اسم المحوّل والمبلغ الصحيح ليتم ربطهما برسالة الاستلام.",
    meta: "pending",
    state: "active",
    badge: "الخطوة الأساسية",
  },
  {
    id: "sms-bridge",
    title: "3. مطابقة فورية عبر SMS Bridge",
    subtitle:
      "جسر الرسائل يتحقق من إشعار التحويل ويضيف الرصيد لمحفظتك، مع خيار المراجعة اليدوية من الإدارة.",
    meta: "approved",
    state: "queued",
    badge: "رصيد فوري",
  },
];

export default function VodafoneInstapayGuidePage() {
  return (
    <GuideArticleShell
      title="شحن المحفظة عبر فودافون كاش وإنستاباي وتشغيل التطبيق"
      shortTitle="فودافون كاش وإنستاباي"
      description="بكل بساطة، رصيدك في مُقْتَرِن بالجنيه المصري. حوّل من فودافون كاش أو إنستاباي، سجل الطلب في البوابة، واتصل بعدها مباشرة من تطبيق Android أو Windows."
      readTimeMinutes={4}
      badges={["Android", "Windows", "EGP"]}
      toc={TOC}
    >
      {/* Section 1: Flowbite / UI Moments Timeline */}
      <section id="flow-timeline" className="scroll-mt-24">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Wallet
                size={20}
                strokeWidth={1.75}
                aria-hidden="true"
                className="text-pine dark:text-emerald"
              />
              <span>مسار الشحن من التحويل إلى الرصيد</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <p className="text-sm leading-[1.7] text-muted-foreground">
              أول ما التحويل يتم، طلبك بيمر بـ 3 مراحل واضحة تقدر تتابع حالتها
              لحظياً في سجل الشحن داخل{" "}
              <Link
                href="/portal"
                className="font-bold text-pine underline-offset-4 hover:underline dark:text-emerald"
              >
                بوابة العميل
              </Link>
              :
            </p>
            <StepTrack items={TOPUP_STEPS} ariaLabel="مراحل شحن المحفظة" />
          </CardContent>
        </Card>
      </section>

      {/* Section 2: Detailed Transfer Steps */}
      <section id="transfer-steps" className="scroll-mt-24">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <CreditCard
                size={20}
                strokeWidth={1.75}
                aria-hidden="true"
                className="text-pine dark:text-emerald"
              />
              <span>خطوات التحويل وإرسال طلب الشحن</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ol className="flex flex-col gap-4 text-sm leading-[1.7]">
              <li className="rounded-md border border-border bg-background p-4">
                <div className="font-bold text-foreground">
                  أولاً: افتح تبويب «شحن المحفظة» في بوابة العميل
                </div>
                <p className="mt-1 text-muted-foreground">
                  ستجد البوابات الفعّالة حالياً (مثل فودافون كاش أو إنستاباي)
                  ورقم المحفظة أو عنوان{" "}
                  <span dir="ltr" className="font-mono font-semibold">
                    IPA
                  </span>{" "}
                  الخاص بالاستلام، بالإضافة لأي ملاحظات تشغيلية.
                </p>
              </li>

              <li className="rounded-md border border-border bg-background p-4">
                <div className="font-bold text-foreground">
                  ثانياً: حوّل المبلغ المطلوب من تطبيقك البنكي أو المحفظة
                </div>
                <p className="mt-1 text-muted-foreground">
                  اختر مبلغاً صحيحاً بالجنيه المصري (مثل{" "}
                  <span dir="ltr" className="font-mono tabular-nums">
                    100
                  </span>{" "}
                  أو{" "}
                  <span dir="ltr" className="font-mono tabular-nums">
                    180
                  </span>{" "}
                  جنيه) وتجنب إرسال مبالغ غير مطابقة لطلبك لتسريع المطابقة
                  التلقائية عبر{" "}
                  <span dir="ltr" className="font-mono font-semibold">
                    SMS Bridge
                  </span>
                  .
                </p>
              </li>

              <li className="rounded-md border border-border bg-background p-4">
                <div className="font-bold text-foreground">
                  ثالثاً: أرسل نموذج طلب الشحن ثم اشترِ باقتك
                </div>
                <p className="mt-1 text-muted-foreground">
                  أدخل المبلغ، رقم أو اسم المحوّل كما يظهر في إشعار التحويل،
                  واختر البوابة. بمجرد تحوّل الحالة إلى{" "}
                  <Badge variant="outline">approved</Badge> يظهر الرصيد في
                  محفظتك وتقدر تشتري الباقة المناسبة من تبويب «الباقات».
                </p>
              </li>
            </ol>
          </CardContent>
        </Card>
      </section>

      {/* Section 3: Android & Windows Connect */}
      <section id="connect-apps" className="scroll-mt-24">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              الاتصال عبر تطبيق Android وتطبيق Windows
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="rounded-md border border-border bg-background p-4">
              <div className="mb-2 flex items-center gap-2 font-bold text-foreground">
                <Smartphone
                  size={18}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="text-pine dark:text-emerald"
                />
                <span>تطبيق Android الرسمي (APK)</span>
              </div>
              <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle2
                    size={16}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="mt-1 shrink-0 text-pine dark:text-emerald"
                  />
                  <span>
                    حمّل ملف <span dir="ltr" className="font-mono">APK</span> من{" "}
                    <Link
                      href="/download"
                      className="font-bold text-pine underline-offset-4 hover:underline dark:text-emerald"
                    >
                      مركز التحميل
                    </Link>{" "}
                    وثبّته على هاتفك.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2
                    size={16}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="mt-1 shrink-0 text-pine dark:text-emerald"
                  />
                  <span>
                    سجّل الدخول بنفس حسابك في مُقْتَرِن ثم اضغط زر الاتصال ليطلب
                    النظام إذن <span dir="ltr" className="font-mono">VpnService</span>{" "}
                    لمرة واحدة فقط.
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-md border border-border bg-background p-4">
              <div className="mb-2 flex items-center gap-2 font-bold text-foreground">
                <Monitor
                  size={18}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="text-pine dark:text-emerald"
                />
                <span>تطبيق Windows الرسمي</span>
              </div>
              <ul className="flex flex-col gap-2 text-sm text-muted-foreground">
                <li className="flex items-start gap-2">
                  <CheckCircle2
                    size={16}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="mt-1 shrink-0 text-pine dark:text-emerald"
                  />
                  <span>
                    نزّل المثبّت الرسمي لـ{" "}
                    <span dir="ltr" className="font-mono">Windows x64</span>{" "}
                    وشغّله بصلاحية مناسبـة لتفعيل النفق الكامل أو البروكسي.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle2
                    size={16}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="mt-1 shrink-0 text-pine dark:text-emerald"
                  />
                  <span>
                    تقدر تتابع استهلاك الجيجابايت والأيام المتبقية مباشرة من
                    الشاشة الرئيسية أو من بوابة الويب.
                  </span>
                </li>
              </ul>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Section 4: Park-UI Callout for Delay / Admin Fallback */}
      <section id="troubleshooting" className="scroll-mt-24">
        <div
          role="note"
          className="rounded-lg border border-gold/45 bg-gold/10 p-5 text-sm leading-[1.7] text-foreground dark:border-gold/35 dark:bg-elevated"
        >
          <div className="mb-2 flex items-center gap-2 font-bold">
            <AlertTriangle
              size={18}
              strokeWidth={1.75}
              aria-hidden="true"
              className="text-pine dark:text-gold"
            />
            <span>لو رسالة SMS اتأخرت أكتر من 5 دقائق</span>
          </div>
          <p className="text-muted-foreground">
            لا تكرر إرسال المبلغ. احتفظ بلقطة شاشة لإيصال التحويل ورقم طلبك
            في بوابة العميل. فريق الإدارة يراجع الطلبات المعلّقة يدوياً عبر
            لوحة المتابعة ويعيد اعتماد الطلب فور التأكد من استلام التحويل.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Button asChild variant="interactive" size="sm">
              <Link href="/portal">اذهب إلى بوابة الشحن</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/guides/faq">راجع الأسئلة الشائعة</Link>
            </Button>
          </div>
        </div>
      </section>
    </GuideArticleShell>
  );
}
