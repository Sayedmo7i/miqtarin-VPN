import {
  ArrowLeft,
  Download,
  KeyRound,
  ShieldCheck,
  Smartphone,
  Wallet,
} from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { ThemeToggle } from "@/components/brand/theme-toggle";
import {
  LeafTabs,
  Reveal,
  TactileButton,
  type LeafTabItem,
} from "@/components/motion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const platformTabs: LeafTabItem[] = [
  {
    id: "android",
    label: "Android APK",
    icon: <Smartphone size={24} strokeWidth={1.75} />,
    content: (
      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium text-foreground">
          تطبيق مُقْتَرِن لنظام Android بنواة{" "}
          <span dir="ltr" className="font-mono">
            sing-box
          </span>{" "}
          وتحقق <span dir="ltr" className="font-mono">SHA-256</span>.
        </p>
        <p className="text-sm text-muted-foreground">
          اتصال بضغطة واحدة دون نسخ روابط أو إعدادات يدوية، مع متابعة استهلاك الباقة مباشرة.
        </p>
      </div>
    ),
  },
  {
    id: "windows",
    label: "Windows",
    icon: <Download size={24} strokeWidth={1.75} />,
    content: (
      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium text-foreground">
          مثبّت Windows المكتبي بوضع النفق الكامل أو وكيل النظام.
        </p>
        <p className="text-sm text-muted-foreground">
          مبني بالتحقق الثابت من بصمة الملف وتحديثات الباقات الفورية عبر نفس الحساب.
        </p>
      </div>
    ),
  },
  {
    id: "ios",
    label: "iOS & Export Profile",
    icon: <KeyRound size={24} strokeWidth={1.75} />,
    content: (
      <div className="flex flex-col gap-3">
        <p className="text-sm font-medium text-foreground">
          ملف تصدير <span dir="ltr" className="font-mono">VLESS</span> ورمز QR جاهز للاستيراد.
        </p>
        <p className="text-sm text-muted-foreground">
          متوافق مع تطبيقات{" "}
          <span dir="ltr" className="font-mono">
            v2raytun
          </span>{" "}
          و{" "}
          <span dir="ltr" className="font-mono">
            Streisand
          </span>{" "}
          على iPhone وiPad من بوابة العميل.
        </p>
      </div>
    ),
  },
];

export default function HomePage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-border bg-card/80 backdrop-blur-xs">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
          <BrandLogo />
          <div className="flex items-center gap-3">
            <Badge variant="secondary">النسخة التأسيسية W1</Badge>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-12 px-4 py-12 sm:px-8">
        <Reveal as="section" className="flex flex-col gap-6">
          <div className="flex max-w-3xl flex-col gap-4">
            <h1 className="text-3xl font-bold leading-tight text-foreground sm:text-4xl">
              اتصال مشفّر ببروتوكول VLESS Reality — نربط الفكرة بالتنفيذ
            </h1>
            <p className="max-w-[68ch] text-base leading-relaxed text-muted-foreground">
              بوابة مُقْتَرِن VPN في مصر: إدارة شفافة للباقات بالجنيه المصري، شحن عبر فودافون كاش وإنستاباي، وتحميل مباشر للتطبيقات المعتمدة أو استخراج ملف التصدير.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <TactileButton variant="interactive" size="lg">
              <span>استكشف الباقات المتاحة</span>
              <ArrowLeft data-icon="inline-end" strokeWidth={1.75} />
            </TactileButton>
            <Button variant="outline" size="lg">
              <Download data-icon="inline-start" strokeWidth={1.75} />
              <span>مركز التحميل</span>
            </Button>
          </div>
        </Reveal>

        <Separator />

        <Reveal as="section" delay={0.05} className="grid gap-6 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-7">
            <h2 className="text-2xl font-bold text-foreground">
              منصات التشغيل المدعومة
            </h2>
            <LeafTabs
              items={platformTabs}
              defaultValue="android"
              listLabel="اختر منصة التشغيل"
            />
          </div>

          <div className="flex flex-col gap-4 lg:col-span-5">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between gap-2">
                  <CardTitle>حماية الجلسة عبر BFF</CardTitle>
                  <ShieldCheck
                    size={24}
                    strokeWidth={1.75}
                    className="text-pine dark:text-emerald"
                  />
                </div>
                <CardDescription>
                  جلسات مشفرة بآلية AES-256-GCM داخل كوكيز HttpOnly معزولة النطاق.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <div className="flex items-center justify-between rounded-md border border-border bg-muted px-3 py-2">
                  <span className="text-sm text-muted-foreground">كوكي العملاء</span>
                  <code dir="ltr" className="font-mono text-xs text-foreground">
                    mq_customer_session
                  </code>
                </div>
                <div className="flex items-center justify-between rounded-md border border-border bg-muted px-3 py-2">
                  <span className="text-sm text-muted-foreground">عملة الفوترة</span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-medium text-pine dark:text-emerald">
                    <Wallet size={24} strokeWidth={1.75} />
                    <span>EGP</span>
                  </span>
                </div>
              </CardContent>
            </Card>

            <Alert variant="accent">
              <ShieldCheck size={24} strokeWidth={1.75} />
              <AlertTitle>جاهز لربط الباقات وبوابة العملاء</AlertTitle>
              <AlertDescription>
                تم تفعيل خطوط Tajawal وInter محلياً دون أي طلبات CDN خارجية، مع عزل كامل لمسارات الإدارة.
              </AlertDescription>
            </Alert>
          </div>
        </Reveal>
      </main>
    </div>
  );
}
