import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { GoogleCallbackClient } from "@/components/auth/google-callback-client";

export const metadata: Metadata = {
  title: "تأكيد الدخول عبر Google",
  description: "استكمال تسجيل الدخول عبر Google إلى مُقْتَرِن VPN.",
  robots: {
    index: false,
    follow: false,
  },
};

export const dynamic = "force-dynamic";

function firstParam(val: string | string[] | undefined): string | undefined {
  return Array.isArray(val) ? val[0] : val;
}

export default async function GoogleCallbackPage({
  searchParams,
}: {
  searchParams: Promise<{
    code?: string | string[];
    state?: string | string[];
    error?: string | string[];
    next?: string | string[];
  }>;
}) {
  const params = await searchParams;

  return (
    <AuthShell>
      <GoogleCallbackClient
        code={firstParam(params.code)}
        state={firstParam(params.state)}
        oauthError={firstParam(params.error)}
        queryNext={firstParam(params.next)}
      />
    </AuthShell>
  );
}
