"use client";

import * as React from "react";
import { History, PlusCircle } from "lucide-react";
import { StatusPill, rechargeStatusMeta } from "@/components/admin/status-pill";
import {
  formatPortalDate,
  formatPortalInt,
  gatewayDisplayName,
} from "@/components/portal/portal-client";
import type { PortalRecharge } from "@/components/portal/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface RechargeHistoryProps {
  recharges: PortalRecharge[];
  onOpenRecharge: () => void;
}

export function RechargeHistory({
  recharges,
  onOpenRecharge,
}: RechargeHistoryProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-muted text-pine dark:text-emerald"
          >
            <History size={20} strokeWidth={1.75} />
          </span>
          <div>
            <CardTitle>سجل طلبات الشحن</CardTitle>
            <p className="text-xs text-muted-foreground">
              أحدث عمليات شحن المحفظة وحالة مراجعتها
            </p>
          </div>
        </div>
        <Button type="button" variant="outline" size="default" onClick={onOpenRecharge}>
          <PlusCircle size={18} strokeWidth={1.75} aria-hidden="true" />
          <span>شحن جديد</span>
        </Button>
      </CardHeader>

      <CardContent>
        {recharges.length === 0 ? (
          <div className="flex flex-col items-start gap-3 rounded-md border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
            <p>
              لا توجد طلبات شحن سابقة بعد. ابدأ بشحن المحفظة عبر فودافون كاش أو إنستاباي.
            </p>
            <Button type="button" variant="outline" size="default" onClick={onOpenRecharge}>
              إنشاء أول طلب شحن
            </Button>
          </div>
        ) : (
          <>
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-start text-sm">
                <thead>
                  <tr className="border-b border-border text-xs text-muted-foreground">
                    <th className="py-2.5 pe-4 text-start font-medium">المبلغ</th>
                    <th className="py-2.5 pe-4 text-start font-medium">البوابة</th>
                    <th className="py-2.5 pe-4 text-start font-medium">رقم المُحوّل</th>
                    <th className="py-2.5 pe-4 text-start font-medium">الحالة</th>
                    <th className="py-2.5 text-start font-medium">التاريخ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {recharges.map((item) => {
                    const meta = rechargeStatusMeta(item.status);
                    return (
                      <tr key={item.id}>
                        <td className="py-3 pe-4 font-bold text-foreground">
                          <span dir="ltr" className="font-mono tabular-nums">
                            {formatPortalInt(item.amount_egp)}
                          </span>{" "}
                          <span className="text-xs font-normal text-muted-foreground">
                            ج.م
                          </span>
                        </td>
                        <td className="py-3 pe-4 text-foreground">
                          {gatewayDisplayName(item.gateway_code)}
                        </td>
                        <td className="py-3 pe-4">
                          <span dir="ltr" className="font-mono text-xs text-foreground tabular-nums">
                            {item.transfer_name}
                          </span>
                        </td>
                        <td className="py-3 pe-4">
                          <StatusPill
                            tone={meta.tone}
                            label={meta.label}
                            pulse={item.status === "pending"}
                          />
                        </td>
                        <td className="py-3 text-xs text-muted-foreground">
                          <span dir="ltr" className="font-mono tabular-nums">
                            {formatPortalDate(item.created_at)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 md:hidden">
              {recharges.map((item) => {
                const meta = rechargeStatusMeta(item.status);
                return (
                  <div
                    key={item.id}
                    className="flex flex-col gap-2 rounded-md border border-border bg-muted/30 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-base font-bold text-foreground">
                        <span dir="ltr" className="font-mono tabular-nums">
                          {formatPortalInt(item.amount_egp)}
                        </span>{" "}
                        <span className="text-xs font-normal text-muted-foreground">
                          ج.م
                        </span>
                      </span>
                      <StatusPill
                        tone={meta.tone}
                        label={meta.label}
                        pulse={item.status === "pending"}
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                      <span>{gatewayDisplayName(item.gateway_code)}</span>
                      <span dir="ltr" className="font-mono tabular-nums text-foreground">
                        {item.transfer_name}
                      </span>
                    </div>
                    <div dir="ltr" className="font-mono text-[11px] tabular-nums text-muted-foreground">
                      {formatPortalDate(item.created_at)}
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
