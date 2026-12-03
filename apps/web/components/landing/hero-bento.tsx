import Link from "next/link";
import { ArrowLeft, Download } from "lucide-react";
import { ShimmerButton } from "@/components/effects/shimmer-button";
import { TunnelSimulator } from "@/components/landing/tunnel-simulator";
import { SplitText, TactileButton } from "@/components/motion";

const FACTS = ["VLESS Reality", "الدفع بالجنيه", "SHA-256 للملفات"] as const;

export function HeroBento() {
  return (
    <section
      aria-label="المقدمة"
      className="mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-6 px-4 py-6 sm:px-8 sm:py-8 lg:grid-cols-12 lg:gap-8 lg:py-10"
    >
      <div className="flex min-w-0 flex-col gap-4 lg:col-span-5">
        <h1 className="text-balance text-3xl font-bold leading-tight text-foreground sm:text-4xl">
          <SplitText text="اتصال مشفّر بضغطة واحدة دون لصق الإعدادات" />
        </h1>
        <p className="max-w-[62ch] text-pretty text-base leading-relaxed text-muted-foreground">
          بروتوكول VLESS Reality على شبكة مُقْتَرِن. تدفع بالجنيه عبر فودافون كاش أو إنستاباي، ثم تحمّل تطبيق Android أو Windows، أو تأخذ ملف تصدير لـ iOS.
        </p>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium text-pine dark:text-emerald">
          {FACTS.map((fact) => (
            <li key={fact} className="border-s border-border ps-4 first:border-s-0 first:ps-0">
              {fact}
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-3">
          <ShimmerButton href="/packages">
            <span>اشترك الآن</span>
            <ArrowLeft size={24} strokeWidth={1.75} />
          </ShimmerButton>
          <TactileButton asChild variant="outline" size="lg">
            <Link href="/download">
              <Download size={24} strokeWidth={1.75} />
              <span>حمّل التطبيق</span>
            </Link>
          </TactileButton>
        </div>
      </div>
      <div className="min-w-0 lg:col-span-7">
        <TunnelSimulator />
      </div>
    </section>
  );
}
