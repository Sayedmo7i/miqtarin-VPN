import type { Metadata } from "next";
import { buildLandingCatalog } from "@/components/landing/catalog-view";
import { ScrollCinemaLanding } from "@/components/landing/scroll-cinema";
import { fetchPublicPackages, fetchPublicReleases } from "@/lib/public-catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "اتصال مُدار بضغطة واحدة",
  description:
    "مُقْتَرِن VPN: اتصال VLESS Reality دون لصق الإعدادات، باقات بالجنيه المصري عبر فودافون كاش وإنستاباي، وتطبيقات Android وWindows مع ملف تصدير لـ iOS.",
};

export default async function HomePage() {
  const [packages, releases] = await Promise.all([
    fetchPublicPackages(),
    fetchPublicReleases(),
  ]);
  const catalog = buildLandingCatalog(packages, releases);

  return <ScrollCinemaLanding catalog={catalog} />;
}