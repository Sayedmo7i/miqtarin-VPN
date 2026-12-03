import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { PortalDashboard } from "@/components/portal/portal-dashboard";
import type { PortalUser } from "@/components/portal/types";
import { CUSTOMER_COOKIE_NAME, decryptSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "بوابة العميل",
  description:
    "إدارة محفظة الجنيه المصري، شحن فودافون كاش وإنستاباي، شراء الباقات، واستخراج رابط Export Profile.",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

function parseBuyPackageId(
  rawBuy: string | string[] | undefined,
): number | null {
  const value = Array.isArray(rawBuy) ? rawBuy[0] : rawBuy;
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!/^[1-9]\d*$/.test(trimmed)) return null;
  return Number(trimmed);
}

export default async function PortalPage({
  searchParams,
}: {
  searchParams: Promise<{ buy?: string | string[] }>;
}) {
  const params = await searchParams;
  const buyId = parseBuyPackageId(params.buy);

  const cookieStore = await cookies();
  const rawCookie = cookieStore.get(CUSTOMER_COOKIE_NAME)?.value;
  const session = await decryptSession(rawCookie, "customer");

  if (!session) {
    const nextParam =
      buyId !== null ? encodeURIComponent(`/portal?buy=${buyId}`) : "/portal";
    redirect(`/login?next=${nextParam}`);
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-8 sm:py-10">
        <PortalDashboard
          initialUser={session.user as PortalUser}
          initialBuyPackageId={buyId}
        />
      </main>
      <SiteFooter />
    </div>
  );
}
