import type { Metadata } from "next";
import Link from "next/link";
import { Info, Layers, QrCode, ShieldCheck, Users } from "lucide-react";
import {
  GuideArticleShell,
  type TocSection,
} from "@/components/guides/guide-article-shell";
import { StepTrack, type StepTrackItem } from "@/components/motion/step-track";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const metadata: Metadata = {
  title: "استيراد Export Profile على iOS وNetMod وحدود الأجهزة",
  description:
    "دليل تشغيل مُقْتَرِن VPN على أجهزة iOS عبر v2raytun وStreisand وعلى الكمبيوتر عبر NetMod مع شرح concurrent_connection_limit وطابور الباقات.",
  alternates: {
    canonical: "/guides/export-profile-ios",
  },
};

const TOC: readonly TocSection[] = [
  { id: "get-export-link", label: "استخراج رابط Export Profile وQR" },
  { id: "ios-netmod-apps", label: "الاستيراد في v2raytun وStreisand وNetMod" },
  { id: "concurrent-limit", label: "فهم حد الأجهزة المتزامنة" },
  { id: "stacked-queue", label: "نظام الطابور التلقائي للباقات" },
] as const;

const QUEUE_TIMELINE: StepTrackItem[] = [
  {
    id: "pkg-active",
    title: "الباقة الحالية — شغّالة الآن",
    subtitle: "تستهلك من رصيد الجيجابايت والأيام الخاصة بها حتى تنتهي.",
    meta: "active",
    state: "active",
    badge: "نشطة",
  },
  {
    id: "pkg-queued-1",
    title: "باقة تم شراؤها مسبقاً #1",
    subtitle: "محفوظة في الطابور بدون خصم أي يوم وتتفعل تلقائياً بعد الأولى.",
    meta: "queued",
    state: "queued",
    badge: "في الطابور",
  },
];

export default function ExportProfileIosGuidePage() {
  return (
    <GuideArticleShell
      title="استيراد Export Profile على iOS وNetMod وحدود الأجهزة المتزامنة"
      shortTitle="iOS وNetMod وحدود الأجهزة"
      description="لأجهزة iPhone وiPad أو مستخدمي NetMod، تقدر تستخرج رابط الإعدادات الآمن (VLESS Reality) أو رمز QR من بوابة العميل وتشغله في ثوانٍ بدون أي تعقيد."
      readTimeMinutes={5}
      badges={["iOS", "NetMod", "v2raytun", "Streisand"]}
      toc={TOC}
    >
      {/* Section 1 */}
      <section id="get-export-link" className="scroll-mt-24">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <QrCode
                size={20}
                strokeWidth={1.75}
                aria-hidden="true"
                className="text-pine dark:text-emerald"
              />
              <span>1. استخراج الرابط ورمز QR من بوابة العميل</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm leading-[1.7] text-muted-foreground">
            <p>
              تأكد أولاً إن عندك باقة نشطة (<Badge variant="outline">active</Badge>
              ). افتح{" "}
              <Link
                href="/portal"
                className="font-bold text-pine underline-offset-4 hover:underline dark:text-emerald"
              >
                بوابة العميل
              </Link>{" "}
              ثم انتقل إلى قسم{" "}
              <span dir="ltr" className="font-mono font-semibold text-foreground">
                Export Profile
              </span>
              .
            </p>
            <ul className="flex flex-col gap-2">
              <li className="rounded-md border border-border bg-background p-3">
                اضغط <strong className="text-foreground">استخراج / تحديث رابط التصدير</strong>{" "}
                لتوليد رابط{" "}
                <span dir="ltr" className="font-mono text-foreground">
                  vless://...
                </span>{" "}
                ورمز QR محلي يظهر مباشرة في الصفحة.
              </li>
              <li className="rounded-md border border-border bg-background p-3">
                احتفظ بهذا الرابط لنفسك فقط، لأنه مربوط باشتراكك وحد أجهزتك
                المتزامنة.
              </li>
            </ul>
          </CardContent>
        </Card>
      </section>

      {/* Section 2: iOS & NetMod Apps */}
      <section id="ios-netmod-apps" className="scroll-mt-24">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">
              2. استيراد الملف داخل التطبيقات المعتمدة
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-3">
            <div className="rounded-md border border-border bg-background p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span dir="ltr" className="font-mono text-sm font-bold text-foreground">
                  v2raytun
                </span>
                <Badge variant="outline">iOS</Badge>
              </div>
              <p className="text-xs leading-[1.7] text-muted-foreground">
                افتح التطبيق واضغط علامة{" "}
                <span dir="ltr" className="font-mono">+</span>، ثم اختر{" "}
                <span dir="ltr" className="font-mono">Import from QR</span>{" "}
                وامسح الرمز الظاهر في بوابة العميل، أو اختر{" "}
                <span dir="ltr" className="font-mono">Import from Clipboard</span>{" "}
                بعد نسخ الرابط.
              </p>
            </div>

            <div className="rounded-md border border-border bg-background p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span dir="ltr" className="font-mono text-sm font-bold text-foreground">
                  Streisand
                </span>
                <Badge variant="outline">iOS / macOS</Badge>
              </div>
              <p className="text-xs leading-[1.7] text-muted-foreground">
                من علامة الإضافة{" "}
                <span dir="ltr" className="font-mono">+</span> اختر{" "}
                <span dir="ltr" className="font-mono">Scan QR Code</span> أو{" "}
                <span dir="ltr" className="font-mono">Import from Clipboard</span>
                . تأكد من ظهور البروفايل بإعدادات{" "}
                <span dir="ltr" className="font-mono">VLESS + Reality</span> ثم
                فعّل الاتصال.
              </p>
            </div>

            <div className="rounded-md border border-border bg-background p-4">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span dir="ltr" className="font-mono text-sm font-bold text-foreground">
                  NetMod
                </span>
                <Badge variant="outline">Windows / Android</Badge>
              </div>
              <p className="text-xs leading-[1.7] text-muted-foreground">
                انسخ رابط التصدير من بوابة العميل، ثم داخل{" "}
                <span dir="ltr" className="font-mono">NetMod</span> اضغط{" "}
                <span dir="ltr" className="font-mono">+</span> واختر{" "}
                <span dir="ltr" className="font-mono">Import from Clipboard</span>{" "}
                واضغط Start بعد تحديد النفق.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Section 3: Concurrent Connection Limit */}
      <section id="concurrent-limit" className="scroll-mt-24">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users
                size={20}
                strokeWidth={1.75}
                aria-hidden="true"
                className="text-pine dark:text-emerald"
              />
              <span>3. إزاي بيشتغل حد الأجهزة المتزامنة؟</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm leading-[1.7] text-muted-foreground">
            <p>
              كل باقة على صفحة{" "}
              <Link
                href="/packages"
                className="font-bold text-pine underline-offset-4 hover:underline dark:text-emerald"
              >
                الباقات
              </Link>{" "}
              توضّح رقم{" "}
              <span dir="ltr" className="font-mono font-semibold text-foreground">
                concurrent_connection_limit
              </span>{" "}
              (مثلاً جهاز واحد، جهازان، أو 3 أجهزة متصلة في نفس اللحظة).
            </p>
            <div className="rounded-md border border-pine/20 bg-secondary p-4 dark:border-emerald/25 dark:bg-elevated">
              <div className="mb-1 flex items-center gap-2 font-bold text-foreground">
                <Info
                  size={16}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="text-pine dark:text-emerald"
                />
                <span>قاعدة مهمة لتجنب قطع الاتصال:</span>
              </div>
              <p className="text-xs leading-[1.7] text-muted-foreground">
                تقدر تحفظ الإعداد على الموبايل واللاب توب معاً، لكن لا تتصل
                بأكثر من الحد المسموح في نفس الوقت. لو باقتك تسمح بجهاز واحد
                فقط، افصل الاتصال من الموبايل قبل ما تشغل اللاب توب.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Section 4: Queued Entitlements */}
      <section id="stacked-queue" className="scroll-mt-24">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Layers
                size={20}
                strokeWidth={1.75}
                aria-hidden="true"
                className="text-pine dark:text-emerald"
              />
              <span>4. شراء باقة إضافية (طابور الباقات التلقائي)</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 text-sm leading-[1.7]">
            <p className="text-muted-foreground">
              لو اشتريت باقة جديدة قبل ما باقتك الحالية تخلص، النظام لا يحذف
              الأيام المتبقية ولا يحسب الباقة الجديدة فوراً. الباقة تدخل في
              الطابور بحالة <Badge variant="outline">queued</Badge> وتبدأ تلقائياً
              في اللحظة التي تنتهي فيها الباقة النشطة:
            </p>
            <StepTrack
              items={QUEUE_TIMELINE}
              ariaLabel="طابور الباقات التلقائي"
            />
            <div className="flex flex-wrap gap-3 pt-2">
              <Button asChild variant="interactive">
                <Link href="/portal">
                  <ShieldCheck size={18} strokeWidth={1.75} aria-hidden="true" />
                  <span>استخرج رابط التصدير الآن</span>
                </Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/packages">قارن حدود الأجهزة في الباقات</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </GuideArticleShell>
  );
}
