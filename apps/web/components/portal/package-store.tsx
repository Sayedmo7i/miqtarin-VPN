"use client";

import * as React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  PlusCircle,
  ShoppingBag,
  ShieldCheck,
  Wifi,
} from "lucide-react";
import { HoldToConfirm } from "@/components/motion";
import {
  formatPortalInt,
  PortalApiError,
  portalRequest,
} from "@/components/portal/portal-client";
import type {
  PortalEntitlement,
  PortalPackage,
} from "@/components/portal/types";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface PackageStoreProps {
  packages: PortalPackage[];
  walletBalanceEgp: number;
  hasActiveEntitlement: boolean;
  selectedPackage: PortalPackage | null;
  onSelectPackage: (pkg: PortalPackage | null) => void;
  onRequestRecharge: (shortfallEgp: number) => void;
  onUnauthorized: () => void;
  onPurchased: (entitlement: PortalEntitlement) => Promise<void> | void;
}

export function PackageStore({
  packages,
  walletBalanceEgp,
  hasActiveEntitlement,
  selectedPackage,
  onSelectPackage,
  onRequestRecharge,
  onUnauthorized,
  onPurchased,
}: PackageStoreProps) {
  const [purchasing, setPurchasing] = React.useState(false);
  const [purchaseError, setPurchaseError] = React.useState<string | null>(null);
  const [insufficientShortfall, setInsufficientShortfall] = React.useState<number | null>(null);

  React.useEffect(() => {
    setPurchaseError(null);
    setInsufficientShortfall(null);
  }, [selectedPackage]);

  const computedShortfall = selectedPackage
    ? Math.max(0, selectedPackage.price_egp - walletBalanceEgp)
    : 0;
  const effectiveShortfall =
    insufficientShortfall !== null
      ? insufficientShortfall
      : computedShortfall > 0
        ? computedShortfall
        : null;
  const balanceAfter = selectedPackage
    ? walletBalanceEgp - selectedPackage.price_egp
    : walletBalanceEgp;

  async function handleConfirmPurchase() {
    if (!selectedPackage || purchasing) return;
    setPurchasing(true);
    setPurchaseError(null);
    try {
      const res = await portalRequest<{ entitlement: PortalEntitlement }>(
        "store/purchase",
        {
          method: "POST",
          body: { package_id: selectedPackage.id },
          onUnauthorized,
        },
      );
      onSelectPackage(null);
      await onPurchased(res.entitlement);
    } catch (err) {
      if (err instanceof PortalApiError) {
        if (err.status === 422 && /insufficient|balance/i.test(err.message)) {
          const fallbackShortfall = Math.max(
            1,
            selectedPackage.price_egp - walletBalanceEgp,
          );
          setInsufficientShortfall(fallbackShortfall);
          setPurchaseError(
            `رصيد المحفظة غير كافٍ — ينقصك ${formatPortalInt(fallbackShortfall)} ج.م لإتمام شراء هذه الباقة.`,
          );
        } else {
          setPurchaseError(err.message);
        }
      } else {
        setPurchaseError("تعذر إتمام شراء الباقة حالياً. حاول مرة أخرى.");
      }
    } finally {
      setPurchasing(false);
    }
  }

  return (
    <section id="portal-store" aria-labelledby="portal-store-heading" className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 id="portal-store-heading" className="text-xl font-bold text-foreground">
            متجر الباقات
          </h2>
          <p className="text-sm text-muted-foreground">
            اشترِ باقة جديدة فوراً من رصيد محفظتك — تُفعّل فوراً أو تضاف إلى الطابور تلقائياً.
          </p>
        </div>
      </div>

      {packages.length === 0 ? (
        <Card>
          <CardContent className="py-6 text-sm text-muted-foreground">
            لا توجد باقات مفعّلة في المتجر حالياً.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {packages.map((pkg) => (
            <Card
              key={pkg.id}
              data-portal-package-id={pkg.id}
              className="flex h-full flex-col justify-between"
            >
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle>{pkg.name}</CardTitle>
                  <span className="inline-flex shrink-0 items-baseline gap-1 rounded-md border border-border bg-secondary px-2.5 py-1 text-pine dark:text-emerald">
                    <span dir="ltr" className="font-mono text-lg font-bold tabular-nums">
                      {formatPortalInt(pkg.price_egp)}
                    </span>
                    <span className="text-xs font-bold">ج.م</span>
                  </span>
                </div>
                {pkg.description ? (
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {pkg.description}
                  </p>
                ) : null}
              </CardHeader>

              <CardContent className="flex flex-1 flex-col justify-between gap-4">
                <ul className="flex flex-col gap-2 text-sm text-foreground">
                  <li className="flex items-center justify-between border-b border-border pb-1.5">
                    <span className="text-muted-foreground">سعة البيانات</span>
                    <span dir="ltr" className="font-mono font-bold tabular-nums">
                      {formatPortalInt(pkg.traffic_quota_gb)} GB
                    </span>
                  </li>
                  <li className="flex items-center justify-between border-b border-border pb-1.5">
                    <span className="text-muted-foreground">مدة الصلاحية</span>
                    <span className="font-bold">
                      <span dir="ltr" className="font-mono tabular-nums">
                        {formatPortalInt(pkg.duration_days)}
                      </span>{" "}
                      يوم
                    </span>
                  </li>
                  <li className="flex items-center justify-between">
                    <span className="text-muted-foreground">الأجهزة المتزامنة</span>
                    <span className="inline-flex items-center gap-1 font-bold">
                      <Wifi size={16} strokeWidth={1.75} className="text-pine dark:text-emerald" aria-hidden="true" />
                      <span dir="ltr" className="font-mono tabular-nums">
                        {formatPortalInt(pkg.concurrent_connection_limit)}
                      </span>
                    </span>
                  </li>
                </ul>

                <Button
                  type="button"
                  variant="interactive"
                  size="default"
                  onClick={() => onSelectPackage(pkg)}
                  className="w-full font-bold"
                >
                  <ShoppingBag size={18} strokeWidth={1.75} aria-hidden="true" />
                  <span>شراء الباقة</span>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={selectedPackage !== null}
        onOpenChange={(open) => {
          if (!open) onSelectPackage(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          {selectedPackage ? (
            <>
              <DialogHeader>
                <DialogTitle>تأكيد شراء {selectedPackage.name}</DialogTitle>
                <DialogDescription>
                  راجع تفاصيل الرصيد وحالة التفعيل قبل خصم قيمة الباقة من المحفظة.
                </DialogDescription>
              </DialogHeader>

              <div className="flex flex-col gap-4">
                <div className="flex flex-col gap-2 rounded-md border border-border bg-muted/50 p-3.5 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">الرصيد الحالي</span>
                    <span dir="ltr" className="font-mono font-bold tabular-nums text-foreground">
                      {formatPortalInt(walletBalanceEgp)} EGP
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">سعر الباقة</span>
                    <span dir="ltr" className="font-mono font-bold tabular-nums text-foreground">
                      {formatPortalInt(selectedPackage.price_egp)} EGP
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-border pt-2">
                    <span className="font-bold text-foreground">الرصيد بعد الشراء</span>
                    <span
                      dir="ltr"
                      className={
                        balanceAfter >= 0
                          ? "font-mono font-bold tabular-nums text-pine dark:text-emerald"
                          : "font-mono font-bold tabular-nums text-amber-800 dark:text-gold"
                      }
                    >
                      {formatPortalInt(balanceAfter)} EGP
                    </span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-md border border-border bg-secondary/60 p-3 text-xs leading-relaxed text-foreground dark:bg-elevated/60">
                  {hasActiveEntitlement ? (
                    <CheckCircle2 size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-pine dark:text-emerald" aria-hidden="true" />
                  ) : (
                    <ShieldCheck size={18} strokeWidth={1.75} className="mt-0.5 shrink-0 text-pine dark:text-emerald" aria-hidden="true" />
                  )}
                  <p>
                    {hasActiveEntitlement
                      ? "لديك باقة نشطة حالياً، لذا ستُضاف هذه الباقة إلى طابور الانتظار وتعمل تلقائياً فور انتهاء باقتك الحالية."
                      : "لا توجد باقة نشطة حالياً، لذا ستُفعّل هذه الباقة فوراً بعد التأكيد ويظهر رابط Export Profile مباشرة."}
                  </p>
                </div>

                {purchaseError ? (
                  <Alert variant="accent" role="alert">
                    <AlertTriangle size={20} strokeWidth={1.75} />
                    <AlertTitle>تعذر إتمام الشراء</AlertTitle>
                    <AlertDescription>{purchaseError}</AlertDescription>
                  </Alert>
                ) : null}

                {effectiveShortfall !== null ? (
                  <div className="flex flex-col gap-3">
                    <Alert variant="accent" role="status">
                      <AlertTriangle size={20} strokeWidth={1.75} />
                      <AlertTitle>رصيد المحفظة غير كافٍ</AlertTitle>
                      <AlertDescription>
                        ينقصك{" "}
                        <span dir="ltr" className="font-mono font-bold tabular-nums">
                          {formatPortalInt(effectiveShortfall)}
                        </span>{" "}
                        ج.م لشراء باقة {selectedPackage.name}.
                      </AlertDescription>
                    </Alert>

                    <Button
                      type="button"
                      variant="interactive"
                      size="lg"
                      onClick={() => {
                        const shortfall = effectiveShortfall;
                        onSelectPackage(null);
                        onRequestRecharge(shortfall);
                      }}
                      className="w-full font-bold"
                    >
                      <PlusCircle size={20} strokeWidth={1.75} aria-hidden="true" />
                      <span>
                        اشحن المحفظة بالمبلغ الناقص ({formatPortalInt(effectiveShortfall)} ج.م)
                      </span>
                    </Button>
                  </div>
                ) : (
                  <HoldToConfirm
                    loading={purchasing}
                    onConfirm={handleConfirmPurchase}
                  />
                )}
              </div>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </section>
  );
}
