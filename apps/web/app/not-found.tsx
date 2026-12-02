import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { Button } from "@/components/ui/button";

export default function NotFoundPage() {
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
