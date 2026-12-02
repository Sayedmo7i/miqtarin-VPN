import Link from "next/link";
import { Activity, Lock, Server, ShieldAlert } from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { ThemeToggle } from "@/components/brand/theme-toggle";
import { Reveal, TactileButton } from "@/components/motion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export default function AdminDashboardPlaceholderPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
          <div className="flex items-center gap-3">
            <BrandLogo />
            <Badge variant="accent">لوحة الإدارة المعزولة</Badge>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-10 sm:px-8">
        <Reveal className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <h1 className="text-3xl font-bold text-foreground">
                وحدة تشغيل مُقْتَرِن VPN
              </h1>
              <p className="text-sm text-muted-foreground">
                نطاق معزول على{" "}
                <span dir="ltr" className="font-mono">
                  admin.vpn.muqtaren.com
                </span>{" "}
                مع جلسات{" "}
                <span dir="ltr" className="font-mono">
                  mq_admin_session
                </span>{" "}
                المستقلة.
              </p>
            </div>
            <TactileButton asChild variant="interactive">
              <Link href="/login">
                <Lock data-icon="inline-start" strokeWidth={1.75} />
                <span>تسجيل دخول المشرف</span>
              </Link>
            </TactileButton>
          </div>
        </Reveal>

        <Separator />

        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>حالة العزل الأمني</CardTitle>
                <Lock
                  size={24}
                  strokeWidth={1.75}
                  className="text-pine dark:text-emerald"
                />
              </div>
              <CardDescription>فصل كامل عن مسارات العملاء</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                جميع طلبات BFF الإدارية تتطلب رمز{" "}
                <span dir="ltr" className="font-mono">
                  Origin
                </span>{" "}
                مطابق وكوكي مشفر مستقل.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>تكامل Marzban</CardTitle>
                <Server
                  size={24}
                  strokeWidth={1.75}
                  className="text-pine dark:text-emerald"
                />
              </div>
              <CardDescription>مزامنة الباقات والاتصالات</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                جاهز لربط مؤشرات المزامنة وطلبات الشحن وإصدارات التطبيقات في المرحلة W4.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>سلامة البوابة</CardTitle>
                <Activity
                  size={24}
                  strokeWidth={1.75}
                  className="text-pine dark:text-emerald"
                />
              </div>
              <CardDescription>Pure JSON API Proxy</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                لا يتم تخزين أي توكن Sanctum داخل{" "}
                <span dir="ltr" className="font-mono">
                  localStorage
                </span>
                .
              </p>
            </CardContent>
          </Card>
        </div>

        <Alert>
          <ShieldAlert size={24} strokeWidth={1.75} />
          <AlertTitle>بيئة الإدارة التأسيسية</AlertTitle>
          <AlertDescription>
            سيتم استكمال شاشات طلبات الشحن والباقات والإصدارات والحسابات على هذه البنية المعزولة.
          </AlertDescription>
        </Alert>
      </main>
    </div>
  );
}
