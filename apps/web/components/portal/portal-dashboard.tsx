"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  LogOut,
  Phone,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { EntitlementsSection } from "@/components/portal/entitlements-section";
import { ExportProfileCard } from "@/components/portal/export-profile-card";
import { PackageStore } from "@/components/portal/package-store";
import {
  PortalApiError,
  portalRequest,
} from "@/components/portal/portal-client";
import { RechargeDrawer } from "@/components/portal/recharge-drawer";
import { RechargeHistory } from "@/components/portal/recharge-history";
import type {
  PaymentGatewayItem,
  PortalEntitlement,
  PortalExportProfile,
  PortalPackage,
  PortalRecharge,
  PortalUser,
  PortalWallet,
} from "@/components/portal/types";
import { WalletCard } from "@/components/portal/wallet-card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export interface PortalDashboardProps {
  initialUser: PortalUser;
  initialBuyPackageId: number | null;
}

export function PortalDashboard({
  initialUser,
  initialBuyPackageId,
}: PortalDashboardProps) {
  const router = useRouter();

  const [user, setUser] = React.useState<PortalUser>(initialUser);
  const [wallet, setWallet] = React.useState<PortalWallet>({
    balance_egp: 0,
    currency: "EGP",
  });
  const [packages, setPackages] = React.useState<PortalPackage[]>([]);
  const [gateways, setGateways] = React.useState<PaymentGatewayItem[]>([]);
  const [recharges, setRecharges] = React.useState<PortalRecharge[]>([]);
  const [entitlements, setEntitlements] = React.useState<PortalEntitlement[]>([]);
  const [exportProfile, setExportProfile] = React.useState<PortalExportProfile | null>(null);
  const [exportLoading, setExportLoading] = React.useState(false);
  const [exportError, setExportError] = React.useState<string | null>(null);

  const [loading, setLoading] = React.useState(true);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [bannerMessage, setBannerMessage] = React.useState<string | null>(null);
  const [loggingOut, setLoggingOut] = React.useState(false);

  const [rechargeOpen, setRechargeOpen] = React.useState(false);
  const [rechargePrefillAmount, setRechargePrefillAmount] = React.useState<number | null>(null);
  const [selectedBuyPackage, setSelectedBuyPackage] = React.useState<PortalPackage | null>(null);
  const buyHandledRef = React.useRef(false);

  const handleUnauthorized = React.useCallback(() => {
    const nextPath =
      initialBuyPackageId !== null
        ? `/login?next=${encodeURIComponent(`/portal?buy=${initialBuyPackageId}`)}`
        : "/login?next=/portal";
    router.replace(nextPath);
  }, [initialBuyPackageId, router]);

  const loadExportProfile = React.useCallback(
    async (hasActive: boolean) => {
      if (!hasActive) {
        setExportProfile(null);
        setExportError(null);
        return;
      }

      setExportLoading(true);
      setExportError(null);
      try {
        const res = await portalRequest<PortalExportProfile>("export-profile", {
          onUnauthorized: handleUnauthorized,
        });
        setExportProfile(res);
      } catch (err) {
        if (err instanceof PortalApiError && err.status === 404) {
          setExportProfile(null);
          setExportError("لا توجد باقة نشطة لتصدير ملف الاتصال.");
        } else if (err instanceof PortalApiError) {
          setExportError(err.message);
        } else {
          setExportError("تعذر تحميل ملف التصدير حالياً.");
        }
      } finally {
        setExportLoading(false);
      }
    },
    [handleUnauthorized],
  );

  const refreshPortalData = React.useCallback(
    async (showInitialSkeleton = false) => {
      if (showInitialSkeleton) {
        setLoading(true);
      }
      setLoadError(null);
      try {
        const [
          meRes,
          walletRes,
          packagesRes,
          gatewaysRes,
          rechargesRes,
          entitlementsRes,
        ] = await Promise.all([
          portalRequest<{ user?: PortalUser }>("me", {
            onUnauthorized: handleUnauthorized,
          }),
          portalRequest<{ wallet?: PortalWallet }>("wallet", {
            onUnauthorized: handleUnauthorized,
          }),
          portalRequest<{ data?: PortalPackage[] }>("packages", {
            onUnauthorized: handleUnauthorized,
          }),
          portalRequest<{ data?: PaymentGatewayItem[] }>("gateways", {
            onUnauthorized: handleUnauthorized,
          }),
          portalRequest<{ data?: PortalRecharge[] }>("recharges", {
            onUnauthorized: handleUnauthorized,
          }),
          portalRequest<{ data?: PortalEntitlement[] }>("entitlements", {
            onUnauthorized: handleUnauthorized,
          }),
        ]);

        if (meRes.user) {
          setUser(meRes.user);
        }
        if (walletRes.wallet) {
          setWallet(walletRes.wallet);
        }
        const nextPackages = Array.isArray(packagesRes.data) ? packagesRes.data : [];
        const nextGateways = Array.isArray(gatewaysRes.data) ? gatewaysRes.data : [];
        const nextRecharges = Array.isArray(rechargesRes.data) ? rechargesRes.data : [];
        const nextEntitlements = Array.isArray(entitlementsRes.data)
          ? entitlementsRes.data
          : [];

        setPackages(nextPackages);
        setGateways(nextGateways);
        setRecharges(nextRecharges);
        setEntitlements(nextEntitlements);

        const hasActive = nextEntitlements.some((item) => item.status === "active");
        await loadExportProfile(hasActive);

        if (
          initialBuyPackageId !== null &&
          !buyHandledRef.current &&
          nextPackages.length > 0
        ) {
          buyHandledRef.current = true;
          const match = nextPackages.find((pkg) => pkg.id === initialBuyPackageId);
          if (match) {
            setSelectedBuyPackage(match);
          }
        }
      } catch (err) {
        if (err instanceof PortalApiError && err.status === 401) {
          return;
        }
        setLoadError(
          err instanceof Error
            ? err.message
            : "تعذر تحميل بيانات بوابة العميل. حاول التحديث.",
        );
      } finally {
        setLoading(false);
      }
    },
    [handleUnauthorized, initialBuyPackageId, loadExportProfile],
  );

  React.useEffect(() => {
    void refreshPortalData(true);
  }, [refreshPortalData]);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/session/logout", {
        method: "POST",
        credentials: "same-origin",
      });
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  const hasActiveEntitlement = entitlements.some(
    (item) => item.status === "active",
  );
  const pendingRechargesCount = recharges.filter(
    (item) => item.status === "pending",
  ).length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col justify-between gap-4 rounded-md border border-border bg-card p-5 sm:flex-row sm:items-center">
        <div className="flex flex-col gap-1.5">
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
            بوابة العميل
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <span
              data-testid="portal-user-badge"
              className="inline-flex min-h-7 items-center gap-1.5 rounded-full border border-pine/25 bg-secondary px-3 py-0.5 font-semibold text-pine dark:border-emerald/30 dark:bg-elevated dark:text-emerald"
            >
              <UserCheck size={15} strokeWidth={1.75} aria-hidden="true" />
              <span dir="ltr" className="font-mono">
                @{user.username}
              </span>
            </span>

            {user.phone_verified_at ? (
              <span className="inline-flex min-h-7 items-center gap-1.5 rounded-full border border-border bg-muted px-3 py-0.5 text-foreground">
                <ShieldCheck size={15} strokeWidth={1.75} className="text-pine dark:text-emerald" aria-hidden="true" />
                <span>رقم واتساب موثّق</span>
                {user.phone_local ? (
                  <span dir="ltr" className="font-mono tabular-nums">
                    {user.phone_local}
                  </span>
                ) : null}
              </span>
            ) : (
              <Link
                href="/login?step=verify"
                className="inline-flex min-h-7 items-center gap-1.5 rounded-full border border-amber-700/25 bg-amber-500/12 px-3 py-0.5 font-medium text-amber-900 hover:opacity-90 dark:border-gold/30 dark:bg-gold/15 dark:text-gold"
              >
                <Phone size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>توثيق رقم الواتساب للمطابقة التلقائية</span>
              </Link>
            )}
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="default"
          disabled={loggingOut}
          onClick={handleLogout}
        >
          {loggingOut ? (
            <Loader2 size={18} strokeWidth={1.75} className="animate-spin" aria-hidden="true" />
          ) : (
            <LogOut size={18} strokeWidth={1.75} aria-hidden="true" />
          )}
          <span>تسجيل الخروج</span>
        </Button>
      </div>

      {bannerMessage ? (
        <Alert
          role="status"
          className="border-pine/30 bg-secondary dark:border-emerald/35 dark:bg-elevated"
        >
          <CheckCircle2 size={20} strokeWidth={1.75} className="text-pine dark:text-emerald" />
          <AlertTitle>تم التنفيذ بنجاح</AlertTitle>
          <AlertDescription>{bannerMessage}</AlertDescription>
        </Alert>
      ) : null}

      {loadError ? (
        <Alert variant="accent" role="alert">
          <AlertCircle size={20} strokeWidth={1.75} />
          <AlertTitle>تعذر تحميل البوابة</AlertTitle>
          <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
            <span>{loadError}</span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void refreshPortalData(true)}
            >
              إعادة المحاولة
            </Button>
          </AlertDescription>
        </Alert>
      ) : null}

      {loading ? (
        <div className="grid gap-6">
          <Skeleton className="h-44 w-full rounded-md" />
          <div className="grid gap-6 lg:grid-cols-2">
            <Skeleton className="h-64 w-full rounded-md" />
            <Skeleton className="h-64 w-full rounded-md" />
          </div>
          <Skeleton className="h-56 w-full rounded-md" />
        </div>
      ) : (
        <>
          <WalletCard
            balanceEgp={wallet.balance_egp}
            pendingRechargesCount={pendingRechargesCount}
            hasActiveEntitlement={hasActiveEntitlement}
            onOpenRecharge={() => {
              setRechargePrefillAmount(null);
              setRechargeOpen(true);
            }}
          />

          <div className="grid gap-6 lg:grid-cols-2">
            <EntitlementsSection entitlements={entitlements} />
            <ExportProfileCard
              hasActiveEntitlement={hasActiveEntitlement}
              exportProfile={exportProfile}
              loading={exportLoading}
              errorMessage={exportError}
            />
          </div>

          <PackageStore
            packages={packages}
            walletBalanceEgp={wallet.balance_egp}
            hasActiveEntitlement={hasActiveEntitlement}
            selectedPackage={selectedBuyPackage}
            onSelectPackage={setSelectedBuyPackage}
            onRequestRecharge={(shortfallEgp) => {
              setRechargePrefillAmount(shortfallEgp);
              setRechargeOpen(true);
            }}
            onUnauthorized={handleUnauthorized}
            onPurchased={async (entitlement) => {
              setEntitlements((prev) =>
                prev.some((item) => item.id === entitlement.id)
                  ? prev
                  : [...prev, entitlement],
              );
              setBannerMessage(
                entitlement.status === "active"
                  ? `تم شراء وتفعيل باقة ${entitlement.package_name ?? ""} بنجاح.`
                  : `تم شراء باقة ${entitlement.package_name ?? ""} وإضافتها إلى طابور الانتظار (#${entitlement.queue_position ?? 1}).`,
              );
              await refreshPortalData(false);
            }}
          />

          <RechargeHistory
            recharges={recharges}
            onOpenRecharge={() => {
              setRechargePrefillAmount(null);
              setRechargeOpen(true);
            }}
          />
        </>
      )}

      <RechargeDrawer
        open={rechargeOpen}
        onOpenChange={setRechargeOpen}
        gateways={gateways}
        prefillAmount={rechargePrefillAmount}
        defaultPhone={user.phone_local ?? undefined}
        onUnauthorized={handleUnauthorized}
        onSubmitted={async ({ recharge, autoApproved }) => {
          setBannerMessage(
            autoApproved
              ? `تم اعتماد شحن ${recharge.amount_egp} ج.م وإضافته إلى رصيدك.`
              : `تم إرسال طلب الشحن رقم #${recharge.id} وهو قيد المراجعة.`,
          );
          await refreshPortalData(false);
        }}
      />
    </div>
  );
}
