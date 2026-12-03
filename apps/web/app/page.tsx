import type { Metadata } from "next";
import { BeforeAfter } from "@/components/landing/before-after";
import { buildLandingCatalog } from "@/components/landing/catalog-view";
import { DownloadLinks } from "@/components/landing/download-links";
import { HeroBento } from "@/components/landing/hero-bento";
import { PackageTeasers } from "@/components/landing/package-teasers";
import { TrustStrip } from "@/components/landing/trust-strip";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { fetchPublicPackages, fetchPublicReleases } from "@/lib/public-catalog";
import "@/components/effects/effects.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "اتصال مشفّر بضغطة واحدة",
  description:
    "مُقْتَرِن VPN: اتصال VLESS Reality دون لصق الإعدادات، باقات بالجنيه المصري عبر فودافون كاش وإنستاباي، وتطبيقات Android وWindows مع ملف تصدير لـ iOS.",
};

export default async function HomePage() {
  const [packages, releases] = await Promise.all([
    fetchPublicPackages(),
    fetchPublicReleases(),
  ]);
  const catalog = buildLandingCatalog(packages, releases);

  return (
    <div className="flex min-h-dvh flex-col overflow-x-clip">
      <SiteHeader />
      <main className="flex-1">
        <HeroBento />
        <TrustStrip />
        <BeforeAfter />
        <PackageTeasers packages={catalog.packages} />
        <DownloadLinks downloads={catalog.downloads} />
      </main>
      <SiteFooter />
    </div>
  );
}
