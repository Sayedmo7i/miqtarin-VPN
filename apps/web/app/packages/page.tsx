import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { PaymentMarksStrip } from "@/components/brand/payment-marks";
import { PackagesStorefront } from "@/components/packages/packages-storefront";
import { parsePublicPackageList } from "@/components/packages/model";
import { Button } from "@/components/ui/button";
import { fetchPublicPackages } from "@/lib/public-catalog";
import { CUSTOMER_COOKIE_NAME, decryptSession } from "@/lib/session";

export const metadata: Metadata = {
  title: "باقات الاتصال",
  description:
    "باقات مُقْتَرِن VPN بالجنيه المصري. اشترِ الباقة، اتصل من التطبيق، أو خد ملف الكونفج لآيفون من نفس الحساب.",
};

interface PackagesPageProps {
  searchParams: Promise<{ fixture?: string | string[] }>;
}

function readFixture(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

async function loadCatalog(fixture: string | undefined) {
  if (process.env.NODE_ENV !== "production") {
    if (fixture === "empty") return { data: [], live: true };
    if (fixture === "error") return { data: [], live: false };
  }
  const result = await fetchPublicPackages();
  return { data: parsePublicPackageList(result.data), live: result.live };
}

async function customerIsSignedIn(): Promise<boolean> {
  const cookieStore = await cookies();
  const session = await decryptSession(
    cookieStore.get(CUSTOMER_COOKIE_NAME)?.value,
    "customer",
  );
  return session !== null;
}

export default async function PackagesPage({ searchParams }: PackagesPageProps) {
  const params = await searchParams;
  const [catalog, signedIn] = await Promise.all([
    loadCatalog(readFixture(params.fixture)),
    customerIsSignedIn(),
  ]);

  return (
    <main className="mx-auto flex w-full max-w-7xl flex-col gap-12 px-4 py-12 sm:px-8">
      <div className="flex max-w-[68ch] flex-col gap-4">
        <h1 className="text-3xl font-bold leading-tight text-foreground sm:text-4xl">
          باقات الاتصال
        </h1>
        <p className="text-base leading-relaxed text-muted-foreground">
          لما تشتري الباقة، نفس الحساب يفتح الاتصال بضغطة في تطبيق أندرويد وويندوز،
          وملف الكونفج (رابط ورمز QR) لآيفون من البوابة. الاتنين تحت الحساب نفسه، وفي
          طابور الاستحقاق نفسه. الرصيد بالجنيه عبر فودافون كاش أو إنستاباي.
        </p>
        <PaymentMarksStrip size="sm" className="gap-2" />
        <div>
          <Button asChild variant="outline">
            <Link href="/download">حمّل التطبيق</Link>
          </Button>
        </div>
      </div>
      <PackagesStorefront
        packages={catalog.data}
        live={catalog.live}
        signedIn={signedIn}
      />
    </main>
  );
}
