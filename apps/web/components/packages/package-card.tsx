import { Smartphone, WalletCards } from "lucide-react";
import type { PublicPackage } from "@/lib/public-catalog";
import { formatInteger, purchaseHref } from "@/components/packages/model";
import { MovingBorder } from "@/components/packages/moving-border";
import { NumberTicker } from "@/components/packages/number-ticker";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import Link from "next/link";

export interface PackageCardProps {
  pkg: PublicPackage;
  matches: boolean;
  featured: boolean;
  recommended: boolean;
  signedIn: boolean;
}

export function PackageCard({
  pkg,
  matches,
  featured,
  recommended,
  signedIn,
}: PackageCardProps) {
  const titleId = `package-title-${pkg.id}`;
  const href = purchaseHref(pkg.id, signedIn);

  return (
    <MovingBorder active={featured} className="h-full">
      <article
        aria-labelledby={titleId}
        data-package-id={pkg.id}
        data-match={matches ? "true" : "false"}
        data-featured={featured ? "true" : "false"}
        className={cn(
          "flex h-full flex-col gap-4 rounded-md border border-border bg-card p-6 text-card-foreground transition-[opacity,transform] duration-150",
          matches ? "opacity-100" : "scale-[0.98] opacity-45",
          featured && "border-transparent",
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <h3 id={titleId} className="text-xl font-bold text-foreground">
            {pkg.name}
          </h3>
          {recommended ? (
            <span className="inline-flex items-center rounded-md bg-gold px-3 py-1 text-sm font-bold text-obsidian">
              الأنسب
            </span>
          ) : null}
        </div>

        {pkg.description ? (
          <p className="text-sm leading-relaxed text-muted-foreground">{pkg.description}</p>
        ) : null}

        <p className="flex items-baseline gap-2 text-foreground">
          <NumberTicker value={pkg.price_egp} className="text-3xl font-bold" />
          <span className="text-base font-medium">ج.م</span>
        </p>

        <ul className="flex flex-col gap-2 text-sm text-foreground">
          <li className="flex items-center gap-2">
            <NumberTicker value={pkg.traffic_quota_gb} className="font-bold" />
            <span>جيجا</span>
          </li>
          <li>{formatInteger(pkg.duration_days)} يوم</li>
          <li>{formatInteger(pkg.concurrent_connection_limit)} اتصالات متزامنة</li>
          <li className="flex items-center gap-2">
            <Smartphone size={24} strokeWidth={1.75} className="text-pine dark:text-emerald" />
            <span>اتصال من التطبيق بضغطة واحدة</span>
          </li>
          <li className="flex items-center gap-2">
            <WalletCards size={24} strokeWidth={1.75} className="text-pine dark:text-emerald" />
            <span>تصدير ملف التعريف من الويب وiOS</span>
          </li>
        </ul>

        <div className="mt-auto flex flex-col gap-2">
          <Button asChild variant="interactive">
            <Link href={href}>اشترِ الآن</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={href}>احصل على الكونفج</Link>
          </Button>
        </div>
      </article>
    </MovingBorder>
  );
}
