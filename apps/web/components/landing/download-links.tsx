import Link from "next/link";
import { Monitor, Smartphone, TabletSmartphone } from "lucide-react";
import type { LandingCatalogView } from "@/components/landing/catalog-view";
import type { AppReleasePlatform } from "@/lib/public-catalog";
import { Button } from "@/components/ui/button";

const ICONS: Record<AppReleasePlatform, typeof Smartphone> = {
  android: Smartphone,
  windows: Monitor,
  ios_guide: TabletSmartphone,
};

export function DownloadLinks({
  downloads,
}: {
  downloads: LandingCatalogView["downloads"];
}) {
  return (
    <section aria-label="التحميل السريع" className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-8">
      <h2 className="mb-4 text-2xl font-bold text-foreground">التحميل السريع</h2>
      {downloads.status === "offline" ? (
        <p className="mb-4 max-w-[62ch] text-base leading-relaxed text-muted-foreground">
          تعذّر جلب الإصدارات المنشورة. الروابط التالية تفتح صفحة التحميل.
        </p>
      ) : null}
      <ul aria-label="روابط التحميل" className="divide-y divide-border border-y border-border">
        {downloads.links.map((link) => {
          const Icon = ICONS[link.platform];
          return (
            <li key={link.platform} className="flex flex-wrap items-center justify-between gap-3 py-4">
              <div className="flex min-w-0 items-center gap-3">
                <Icon size={24} strokeWidth={1.75} className="shrink-0 text-pine dark:text-emerald" />
                <div className="min-w-0">
                  <p className="font-medium text-foreground">{link.title}</p>
                  <p className="text-sm text-muted-foreground">
                    {link.note}
                    {link.sizeLabel ? `، ${link.sizeLabel}` : ""}
                  </p>
                </div>
              </div>
              <Button asChild variant="outline">
                <Link
                  href={link.href}
                  target={link.external ? "_blank" : undefined}
                  rel={link.external ? "noopener noreferrer" : undefined}
                >
                  {link.action}
                </Link>
              </Button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
