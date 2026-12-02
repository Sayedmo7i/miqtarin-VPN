import { cookies } from "next/headers";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import type { CustomerAccountUser } from "@/lib/customer-auth-bff";
import { CUSTOMER_COOKIE_NAME, decryptSession } from "@/lib/session";

export async function getInitialCustomerUser(): Promise<CustomerAccountUser | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(CUSTOMER_COOKIE_NAME)?.value;
  const session = await decryptSession(raw, "customer");
  return (session?.user as CustomerAccountUser | undefined) ?? null;
}

export function AuthShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-10 sm:px-8 sm:py-12">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
