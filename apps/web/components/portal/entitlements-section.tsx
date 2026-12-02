"use client";

import * as React from "react";
import Link from "next/link";
import { CalendarClock, Layers, ShoppingBag } from "lucide-react";
import { StatusPill } from "@/components/admin/status-pill";
import { StepTrack, TideProgress, type StepTrackItem } from "@/components/motion";
import {
  formatPortalDate,
  formatPortalInt,
  remainingDaysFromIso,
} from "@/components/portal/portal-client";
import type { PortalEntitlement } from "@/components/portal/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface EntitlementsSectionProps {
  entitlements: PortalEntitlement[];
}

export function EntitlementsSection({ entitlements }: EntitlementsSectionProps) {
  const active = entitlements.find((item) => item.status === "active") ?? null;
  const queued = entitlements
    .filter((item) => item.status === "queued")
    .sort((a, b) => (a.queue_position ?? 999) - (b.queue_position ?? 999));

  if (!active && queued.length === 0) {
    return (
      <Card>
        <CardHeader className="flex flex-row items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-pine dark:text-emerald"
          >
            <Layers size={20} strokeWidth={1.75} />
          </span>
          <div>
            <CardTitle>الباقة النشطة وطابور التجديد</CardTitle>
            <p className="text-xs text-muted-foreground">
              متابعة استهلاك الجيجابايت والباقات المنتظرة في الطابور
            </p>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-start gap-4 rounded-md border border-border bg-muted/40 p-5">
            <p className="text-base font-bold text-foreground">
              لا توجد باقات نشطة بعد — تصفح المتجر
            </p>
            <p className="text-sm text-muted-foreground">
              اشترِ إحدى الباقات أدناه أو تصفح مقارنة الباقات لاختيار السعة المناسبة لأجهزتك.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="interactive">
                <Link href="/packages">
                  <ShoppingBag size={18} strokeWidth={1.75} aria-hidden="true" />
                  <span>تصفح المتجر</span>
                </Link>
              </Button>
              <Button asChild variant="outline">
                <a href="#portal-store">الشراء من البوابة</a>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const remainingGb = active
    ? Math.max(0, active.traffic_quota_gb - active.traffic_used_gb)
    : 0;
  const remainingDays = active ? remainingDaysFromIso(active.ends_at) : 0;
  const remainingRatio =
    active && active.traffic_quota_gb > 0
      ? remainingGb / active.traffic_quota_gb
      : 0;

  const trackItems: StepTrackItem[] = [];
  if (active) {
    trackItems.push({
      id: `ent-${active.id}`,
      title: active.package_name ?? `باقة #${active.package_id}`,
      badge: "نشطة الآن",
      subtitle: `متبقي ${formatPortalInt(remainingGb)} GB من ${formatPortalInt(active.traffic_quota_gb)} GB · ${formatPortalInt(remainingDays)} يوم متبقي`,
      meta: active.ends_at ? formatPortalDate(active.ends_at) : undefined,
      state: "active",
    });
  }
  for (const item of queued) {
    trackItems.push({
      id: `ent-${item.id}`,
      title: item.package_name ?? `باقة #${item.package_id}`,
      badge: `في الطابور #${item.queue_position ?? 1}`,
      subtitle: `${formatPortalInt(item.traffic_quota_gb)} GB · ${formatPortalInt(item.duration_days)} يوم — تبدأ تلقائياً بعد الباقة السابقة`,
      meta: `${formatPortalInt(item.traffic_quota_gb)} GB`,
      state: "queued",
    });
  }

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-secondary text-pine dark:text-emerald"
          >
            <Layers size={20} strokeWidth={1.75} />
          </span>
          <div>
            <CardTitle>الباقة النشطة وطابور التجديد</CardTitle>
            <p className="text-xs text-muted-foreground">
              متابعة الرصيد المتبقي والباقات المجدولة في الطابور
            </p>
          </div>
        </div>
        {active ? (
          <StatusPill tone="success" label="نشطة الآن" pulse />
        ) : null}
      </CardHeader>

      <CardContent className="flex flex-col gap-6">
        {active ? (
          <div className="flex flex-col gap-4 rounded-md border border-pine/20 bg-secondary/70 p-4 dark:border-emerald/25 dark:bg-elevated/60">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-foreground">
                  {active.package_name ?? `باقة #${active.package_id}`}
                </h3>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                  <CalendarClock size={14} strokeWidth={1.75} aria-hidden="true" />
                  <span>تنتهي في:</span>
                  <span dir="ltr" className="font-mono tabular-nums text-foreground">
                    {formatPortalDate(active.ends_at)}
                  </span>
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-xs">
                <span className="text-muted-foreground">المتبقي:</span>
                <span dir="ltr" className="font-mono font-bold tabular-nums text-pine dark:text-emerald">
                  {formatPortalInt(remainingDays)} يوم
                </span>
              </div>
            </div>

            <TideProgress
              value={remainingGb}
              max={active.traffic_quota_gb}
              label="سعة البيانات المتبقية"
              summary={`${formatPortalInt(remainingGb)} / ${formatPortalInt(active.traffic_quota_gb)} GB`}
              tone={remainingRatio <= 0.15 ? "warning" : "default"}
            />
          </div>
        ) : null}

        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-bold text-foreground">
            ترتيب الطابور ({formatPortalInt(trackItems.length)})
          </h3>
          <StepTrack
            items={trackItems}
            ariaLabel="ترتيب الباقات النشطة والمنتظرة"
          />
        </div>
      </CardContent>
    </Card>
  );
}
