"use client";

import * as React from "react";
import { createColumnHelper } from "@tanstack/react-table";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  RefreshCw,
  Wallet,
  XCircle,
} from "lucide-react";
import {
  adminFetch,
  AdminProxyError,
  formatCairoDateTime,
  formatGatewayLabel,
} from "@/components/admin/admin-client";
import { useAdminSession } from "@/components/admin/admin-shell";
import {
  AdminTable,
  type AdminTableFeatures,
} from "@/components/admin/admin-table";
import { CopyField } from "@/components/admin/copy-field";
import { AdminEmptyState } from "@/components/admin/empty-state";
import { rechargeStatusMeta, StatusPill } from "@/components/admin/status-pill";
import type { AdminRecharge } from "@/components/admin/types";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type StatusFilter = "pending" | "approved" | "rejected" | "all";

const EMPTY_RECHARGES: AdminRecharge[] = [];
const helper = createColumnHelper<AdminTableFeatures, AdminRecharge>();

export default function AdminRechargesPage() {
  const { handleUnauthorized } = useAdminSession();
  const [statusFilter, setStatusFilter] = React.useState<StatusFilter>("pending");
  const [rows, setRows] = React.useState<AdminRecharge[]>(EMPTY_RECHARGES);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const [selected, setSelected] = React.useState<AdminRecharge | null>(null);
  const [rejectReason, setRejectReason] = React.useState("");
  const [rejectError, setRejectError] = React.useState<string | null>(null);
  const [mutating, setMutating] = React.useState(false);

  const loadRecharges = React.useCallback(
    async (filter: StatusFilter) => {
      setLoading(true);
      setError(null);
      const query = filter === "all" ? "recharges?status=" : `recharges?status=${filter}`;
      try {
        const res = await adminFetch<{ data: AdminRecharge[] }>(query, {
          onUnauthorized: handleUnauthorized,
        });
        setRows(res.data ?? EMPTY_RECHARGES);
      } catch (err) {
        if (err instanceof AdminProxyError && err.status === 401) return;
        setError(
          err instanceof Error ? err.message : "تعذر تحميل طلبات الشحن.",
        );
      } finally {
        setLoading(false);
      }
    },
    [handleUnauthorized],
  );

  React.useEffect(() => {
    void loadRecharges(statusFilter);
  }, [statusFilter, loadRecharges]);

  function openInspect(recharge: AdminRecharge) {
    setSelected(recharge);
    setRejectReason("");
    setRejectError(null);
  }

  async function handleApprove() {
    if (!selected || mutating) return;
    setMutating(true);
    setRejectError(null);
    setError(null);
    setFeedback(null);

    try {
      const res = await adminFetch<{
        data: AdminRecharge;
        credited: boolean;
        already_processed: boolean;
      }>(`recharges/${selected.id}/approve`, {
        method: "POST",
        onUnauthorized: handleUnauthorized,
      });

      setSelected(res.data);
      setFeedback(
        res.already_processed
          ? `الطلب #${selected.id} تمت معالجته مسبقاً.`
          : `تم اعتماد الطلب #${selected.id} وشحن ${selected.amount_egp} EGP للمحفظة.`,
      );
      await loadRecharges(statusFilter);
    } catch (err) {
      if (err instanceof AdminProxyError && err.status === 401) return;
      setRejectError(
        err instanceof Error ? err.message : "تعذر اعتماد طلب الشحن.",
      );
    } finally {
      setMutating(false);
    }
  }

  async function handleReject(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selected || mutating) return;

    const trimmed = rejectReason.trim();
    if (trimmed.length < 3) {
      setRejectError("سبب الرفض يجب أن يكون 3 أحرف على الأقل.");
      return;
    }
    if (trimmed.length > 500) {
      setRejectError("سبب الرفض يجب ألا يتجاوز 500 حرف.");
      return;
    }

    setMutating(true);
    setRejectError(null);
    setError(null);
    setFeedback(null);

    try {
      const res = await adminFetch<{
        data: AdminRecharge;
        already_processed: boolean;
      }>(`recharges/${selected.id}/reject`, {
        method: "POST",
        body: { reason: trimmed },
        onUnauthorized: handleUnauthorized,
      });

      setSelected(res.data);
      setFeedback(`تم رفض الطلب #${selected.id}.`);
      await loadRecharges(statusFilter);
    } catch (err) {
      if (err instanceof AdminProxyError && err.status === 401) return;
      if (err instanceof AdminProxyError && err.errors?.reason?.[0]) {
        setRejectError(err.errors.reason[0]);
      } else {
        setRejectError(
          err instanceof Error ? err.message : "تعذر رفض طلب الشحن.",
        );
      }
    } finally {
      setMutating(false);
    }
  }

  const columns = React.useMemo(
    () =>
      helper.columns([
        helper.accessor("id", {
          header: "#",
          cell: (info) => (
            <span dir="ltr" className="font-mono text-xs tabular-nums">
              #{info.getValue()}
            </span>
          ),
        }),
        helper.accessor("username", {
          header: "الحساب",
          cell: (info) => (
            <span dir="ltr" className="font-mono text-xs font-medium [unicode-bidi:isolate]">
              {info.getValue() ?? `#${info.row.original.user_id}`}
            </span>
          ),
        }),
        helper.accessor("gateway_code", {
          header: "البوابة",
          cell: (info) => <span>{formatGatewayLabel(info.getValue())}</span>,
        }),
        helper.accessor("transfer_name", {
          header: "مرجع التحويل",
          cell: (info) => (
            <span dir="ltr" className="font-mono text-xs [unicode-bidi:isolate]">
              {info.getValue()}
            </span>
          ),
        }),
        helper.accessor("amount_egp", {
          header: "المبلغ",
          cell: (info) => (
            <span dir="ltr" className="font-mono font-bold tabular-nums [unicode-bidi:isolate]">
              {info.getValue()} EGP
            </span>
          ),
        }),
        helper.accessor("status", {
          header: "الحالة",
          cell: (info) => {
            const meta = rechargeStatusMeta(info.getValue());
            return <StatusPill tone={meta.tone} label={meta.label} />;
          },
        }),
        helper.accessor("created_at", {
          header: "التاريخ",
          cell: (info) => (
            <span dir="ltr" className="font-mono text-xs text-muted-foreground tabular-nums">
              {formatCairoDateTime(info.getValue())}
            </span>
          ),
        }),
        helper.display({
          id: "actions",
          header: "إجراءات",
          cell: (info) => (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => openInspect(info.row.original)}
            >
              <Eye size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>فحص</span>
            </Button>
          ),
        }),
      ]),
    [],
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">طلبات الشحن</h1>
          <p className="text-sm text-muted-foreground">
            مراجعة تحويلات فودافون كاش وإنستاباي واعتمادها أو رفضها مع سبب واضح.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => void loadRecharges(statusFilter)}
          disabled={loading}
        >
          <RefreshCw size={18} strokeWidth={1.75} aria-hidden="true" />
          <span>تحديث</span>
        </Button>
      </div>

      <Tabs
        value={statusFilter}
        onValueChange={(value) => setStatusFilter(value as StatusFilter)}
      >
        <TabsList className="w-fit flex-wrap">
          <TabsTrigger value="pending">قيد المراجعة</TabsTrigger>
          <TabsTrigger value="approved">معتمد</TabsTrigger>
          <TabsTrigger value="rejected">مرفوض</TabsTrigger>
          <TabsTrigger value="all">الكل</TabsTrigger>
        </TabsList>
      </Tabs>

      {feedback ? (
        <Alert role="status">
          <CheckCircle2 size={20} strokeWidth={1.75} className="text-pine dark:text-emerald" aria-hidden="true" />
          <AlertTitle>تم تحديث الطلب</AlertTitle>
          <AlertDescription>{feedback}</AlertDescription>
        </Alert>
      ) : null}

      {error ? (
        <Alert role="alert">
          <AlertCircle size={20} strokeWidth={1.75} aria-hidden="true" />
          <AlertTitle>تعذر تحميل الطلبات</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <AdminTable
        data={rows}
        columns={columns}
        loading={loading}
        caption="جدول طلبات الشحن"
        emptyState={
          <AdminEmptyState
            icon={Wallet}
            title="لا توجد طلبات شحن في هذا التصنيف"
            description="جرّب التبديل بين حالات الطلب أو حدّث القائمة."
          />
        }
      />

      <Sheet open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent side="end" className="w-full max-w-md overflow-y-auto">
          {selected ? (
            <>
              <SheetHeader>
                <SheetTitle>
                  فحص طلب الشحن{" "}
                  <span dir="ltr" className="font-mono tabular-nums">
                    #{selected.id}
                  </span>
                </SheetTitle>
                <SheetDescription>
                  مراجعة بيانات التحويل قبل الإضافة إلى رصيد العميل.
                </SheetDescription>
              </SheetHeader>

              <div className="mt-4 flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-muted/40 p-3 text-sm">
                  <div>
                    <span className="block text-xs text-muted-foreground">المستخدم</span>
                    <span dir="ltr" className="font-mono font-bold">
                      {selected.username ?? `#${selected.user_id}`}
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-muted-foreground">المبلغ</span>
                    <span dir="ltr" className="font-mono font-bold tabular-nums">
                      {selected.amount_egp} EGP
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-muted-foreground">البوابة</span>
                    <span>{formatGatewayLabel(selected.gateway_code)}</span>
                  </div>
                  <div>
                    <span className="block text-xs text-muted-foreground">الحالة</span>
                    <div className="mt-1">
                      <StatusPill
                        tone={rechargeStatusMeta(selected.status).tone}
                        label={rechargeStatusMeta(selected.status).label}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label>مرجع التحويل (الاسم / الرقم)</Label>
                  <CopyField value={selected.transfer_name} label="نسخ مرجع التحويل" />
                </div>

                {selected.payment_intent_id ? (
                  <div className="flex flex-col gap-1.5">
                    <Label>معرف الدفع (Payment Intent)</Label>
                    <CopyField value={selected.payment_intent_id} label="نسخ معرف الدفع" />
                  </div>
                ) : null}

                {selected.notes ? (
                  <div className="rounded-md border border-border bg-muted/50 p-3 text-sm">
                    <span className="block text-xs font-medium text-muted-foreground">
                      ملاحظات / سبب الرفض
                    </span>
                    <p className="mt-1 text-foreground">{selected.notes}</p>
                  </div>
                ) : null}

                <div className="grid grid-cols-2 gap-3 text-xs text-muted-foreground">
                  <div>
                    <span className="block">تاريخ الإنشاء</span>
                    <span dir="ltr" className="font-mono tabular-nums text-foreground">
                      {formatCairoDateTime(selected.created_at)}
                    </span>
                  </div>
                  <div>
                    <span className="block">تاريخ المعالجة</span>
                    <span dir="ltr" className="font-mono tabular-nums text-foreground">
                      {formatCairoDateTime(selected.processed_at)}
                    </span>
                  </div>
                </div>

                {rejectError ? (
                  <Alert role="alert" className="border-red-700/30 bg-red-500/10 text-red-900 dark:text-red-200">
                    <AlertCircle size={18} strokeWidth={1.75} aria-hidden="true" />
                    <AlertDescription>{rejectError}</AlertDescription>
                  </Alert>
                ) : null}

                {selected.status === "pending" ? (
                  <div className="flex flex-col gap-4 border-t border-border pt-4">
                    <Button
                      type="button"
                      variant="interactive"
                      disabled={mutating}
                      onClick={() => void handleApprove()}
                      className="w-full font-bold"
                    >
                      <CheckCircle2 size={18} strokeWidth={1.75} aria-hidden="true" />
                      <span>{mutating ? "جارٍ التنفيذ..." : "اعتماد وشحن المحفظة"}</span>
                    </Button>

                    <form onSubmit={handleReject} className="flex flex-col gap-2.5">
                      <Label htmlFor="reject-reason">سبب الرفض (3 أحرف على الأقل)</Label>
                      <Input
                        id="reject-reason"
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="مثال: لم يتم العثور على تحويل مطابق"
                        disabled={mutating}
                      />
                      <Button
                        type="submit"
                        variant="outline"
                        disabled={mutating}
                        className="w-full border-red-700/40 text-red-800 hover:bg-red-500/10 dark:border-red-400/40 dark:text-red-300"
                      >
                        <XCircle size={18} strokeWidth={1.75} aria-hidden="true" />
                        <span>رفض الطلب</span>
                      </Button>
                    </form>
                  </div>
                ) : null}
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}
