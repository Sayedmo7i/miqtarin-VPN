import { cookies } from "next/headers";
import { CustomerChrome } from "@/components/layout/customer-chrome";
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
    <CustomerChrome>
      <main className="relative flex flex-1 flex-col justify-center px-4 py-10 sm:px-8 sm:py-12">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-radial-[ellipse_at_top] from-emerald/15 to-transparent to-70% dark:from-pine/55"
        />
        <div className="relative mx-auto w-full max-w-lg">{children}</div>
      </main>
    </CustomerChrome>
  );
}
