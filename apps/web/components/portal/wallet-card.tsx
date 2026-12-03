"use client";

import * as React from "react";
import { PlusCircle, Wallet } from "lucide-react";
import { NumberTicker } from "@/components/packages/number-ticker";
import { formatPortalInt } from "@/components/portal/portal-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface WalletCardProps {
  balanceEgp: number;
  pendingRechargesCount: number;
  hasActiveEntitlement: boolean;
  onOpenRecharge: () => void;
}

export function WalletCard({
  balanceEgp,
  pendingRechargesCount,
  hasActiveEntitlement,
  onOpenRecharge,
}: WalletCardProps) {
  return (
    <Card className="border-pine/20 dark:border-emerald/20">
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-md border border-border bg-secondary text-pine dark:text-emerald"
          >
            <Wallet size={24} strokeWidth={1.75} />
          </span>
          <div>
            <CardTitle>محفظة الجنيه المصري</CardTitle>
            <p className="text-xs text-muted-foreground">
              الرصيد المتاح لشراء الباقات وتجديد الاشتراك
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1.5">
          <div className="flex items-baseline gap-2">
            <NumberTicker
              value={balanceEgp}
              className="font-mono text-4xl font-bold text-foreground tabular-nums"
            />
            <span className="text-base font-bold text-pine dark:text-emerald">
              ج.م
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
            <span>
              حالة الخدمة:{" "}
              <strong className="text-foreground">
                {hasActiveEntitlement ? "اشتراك نشط" : "بدون باقة نشطة"}
              </strong>
            </span>
            {pendingRechargesCount > 0 ? (
              <span className="inline-flex items-center rounded-full border border-amber-700/25 bg-amber-500/12 px-2.5 py-0.5 font-medium text-amber-900 dark:border-gold/30 dark:bg-gold/15 dark:text-gold">
                {formatPortalInt(pendingRechargesCount)} طلب شحن قيد المراجعة
              </span>
            ) : null}
          </div>
        </div>

        <Button
          type="button"
          variant="interactive"
          size="lg"
          onClick={onOpenRecharge}
          className="w-full font-bold sm:w-auto"
        >
          <PlusCircle size={20} strokeWidth={1.75} aria-hidden="true" />
          <span>شحن المحفظة</span>
        </Button>
      </CardContent>
    </Card>
  );
}
