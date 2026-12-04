import { headers } from "next/headers";
import Link from "next/link";
import { ArrowRight, Package as PackageIcon } from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { CustomerChrome } from "@/components/layout/customer-chrome";
import { Button } from "@/components/ui/button";

export default async function NotFoundPage() {
  const headerStore = await headers();

  if (headerStore.get("x-mq-origin") === "admin") {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col items-center justify-center gap-6 px-4 text-center">
        <BrandLogo />
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold text-foreground">
            الصفحة غير متاحة
          </h1>
          <p className="text-sm text-muted-foreground">
            تأكد من صحة الرابط أو ارجع إلى الصفحة الرئيسية.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/">
            <ArrowRight data-icon="inline-start" strokeWidth={1.75} />
            <span>العودة للرئيسية</span>
          </Link>
        </Button>
      </main>
    );
  }

  return (
    <CustomerChrome>
      <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center gap-6 px-4 py-16 text-center">
        <p aria-hidden className="text-7xl font-bold leading-none text-pine dark:text-emerald">
          ٤٠٤
        </p>
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold text-foreground">الصفحة غير متاحة</h1>
          <p className="text-base text-muted-foreground">
            الرابط ده مش موجود أو اتنقل. ارجع للرئيسية أو اختار باقتك من صفحة الباقات.
          </p>
        </div>
        <div className="flex flex-wrap justify-center gap-3">
          <Button asChild variant="interactive" size="lg" className="font-bold shadow-lg shadow-emerald/25">
            <Link href="/">
              <ArrowRight strokeWidth={1.75} />
              <span>العودة للرئيسية</span>
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/packages">
              <PackageIcon strokeWidth={1.75} />
              <span>شوف الباقات</span>
            </Link>
          </Button>
        </div>
      </main>
    </CustomerChrome>
  );
}
