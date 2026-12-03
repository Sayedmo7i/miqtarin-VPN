import type { Metadata } from "next";
import { AuthExperience } from "@/components/auth/auth-experience";
import { AuthShell, getInitialCustomerUser } from "@/components/auth/auth-shell";
import { sanitizeSafeRedirect } from "@/lib/safe-redirect";

export const metadata: Metadata = {
  title: "إنشاء حساب جديد",
  description:
    "أنشئ حساباً جديداً في مُقْتَرِن VPN وفعّل رقم الواتساب والبريد الإلكتروني بخطوات آمنة.",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[]; step?: string | string[] }>;
}) {
  const params = await searchParams;
  const nextPath = sanitizeSafeRedirect(params.next);
  const step = Array.isArray(params.step) ? params.step[0] : params.step;
  const initialUser = await getInitialCustomerUser();

  return (
    <AuthShell>
      <AuthExperience
        initialMode="register"
        nextPath={nextPath}
        initialUser={initialUser}
        initialStep={step}
      />
    </AuthShell>
  );
}
