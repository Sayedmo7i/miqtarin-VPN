import type { Metadata } from "next";
import { buildLandingCatalog } from "@/components/landing/catalog-view";
import { ScrollCinemaLanding } from "@/components/landing/scroll-cinema";
import { fetchPublicPackages, fetchPublicReleases } from "@/lib/public-catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "اتصال جاهز بضغطة واحدة",
  description:
    "مُقْتَرِن VPN: اتصال بضغطة واحدة من غير لصق إعدادات. باقات بالجنيه المصري تدفعها بفودافون كاش أو إنستاباي، وتطبيقات أندرويد وويندوز، وملف كونفج لآيفون.",
};

export default async function HomePage() {
  const [packages, releases] = await Promise.all([
    fetchPublicPackages(),
    fetchPublicReleases(),
  ]);
  const catalog = buildLandingCatalog(packages, releases);

  return <ScrollCinemaLanding catalog={catalog} />;
}