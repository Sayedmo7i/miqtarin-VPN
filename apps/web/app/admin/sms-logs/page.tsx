"use client";

import * as React from "react";
import { createColumnHelper } from "@tanstack/react-table";
import {
  AlertCircle,
  Eye,
  MessageSquareText,
  RefreshCw,
} from "lucide-react";
import {
  adminFetch,
  AdminProxyError,
  formatCairoDateTime,
} from "@/components/admin/admin-client";
import { useAdminSession } from "@/components/admin/admin-shell";
import {
  AdminTable,
  type AdminTableFeatures,
} from "@/components/admin/admin-table";
import { CopyField, InlineCopyButton } from "@/components/admin/copy-field";
import { AdminEmptyState } from "@/components/admin/empty-state";
import { smsStatusMeta, StatusPill } from "@/components/admin/status-pill";
import type { AdminSmsLog, AdminSmsOpsSummary } from "@/components/admin/types";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

type SmsFilter = "all" | "success" | "awaiting_match" | "failed";

const EMPTY_LOGS: AdminSmsLog[] = [];
const helper = createColumnHelper<AdminTableFeatures, AdminSmsLog>();

export default function AdminSmsLogsPage() {
  const { handleUnauthorized } = useAdminSession();
  const [statusFilter, setStatusFilter] = React.useState<SmsFilter>("all");
  const [summary, setSummary] = React.useState<AdminSmsOpsSummary | null>(null);
  const [logs, setLogs] = React.useState<AdminSmsLog[]>(EMPTY_LOGS);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [selected, setSelected] = React.useState<AdminSmsLog | null>(null);

  const loadData = React.useCallback(
    async (filter: SmsFilter) => {
      setLoading(true);
      setError(null);
      const logsPath =
        filter === "all" ? "sms-logs" : `sms-logs?status=${filter}`;
      try {
        const [opsRes, logsRes] = await Promise.all([
          adminFetch<{ data: AdminSmsOpsSummary }>("ops/sms-bridge", {
            onUnauthorized: handleUnauthorized,
          }),
          adminFetch<{ data: AdminSmsLog[] }>(logsPath, {
            onUnauthorized: handleUnauthorized,
          }),
        ]);
        setSummary(opsRes.data);
        setLogs(logsRes.data ?? EMPTY_LOGS);
      } catch (err) {
        if (err instanceof AdminProxyError && err.status === 401) return;
        setError(
          err instanceof Error ? err.message : "تعذر تحميل سجل رسائل SMS.",
        );
      } finally {
        setLoading(false);
      }
    },
    [handleUnauthorized],
  );

  React.useEffect(() => {
    void loadData(statusFilter);
  }, [statusFilter, loadData]);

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
        helper.accessor("sender", {
          header: "المرسل",
          cell: (info) => (
            <span dir="ltr" className="font-mono text-xs font-medium">
              {info.getValue() ?? "—"}
            </span>
          ),
        }),
        helper.accessor("content", {
          header: "نص الرسالة",
          cell: (info) => (
            <div className="flex max-w-md items-center gap-2">
              <span className="truncate text-xs">{info.getValue()}</span>
              <InlineCopyButton value={info.getValue()} label="نسخ" />
            </div>
          ),
        }),
        helper.accessor("status", {
          header: "الحالة",
          cell: (info) => {
            const meta = smsStatusMeta(info.getValue());
            return <StatusPill tone={meta.tone} label={meta.label} />;
          },
        }),
        helper.accessor("recharge_request_id", {
          header: "طلب الشحن",
          cell: (info) =>
            info.getValue() ? (
              <span dir="ltr" className="font-mono text-xs tabular-nums">
                #{info.getValue()}
              </span>
            ) : (
              <span className="text-xs text-muted-foreground">—</span>
            ),
        }),
        helper.accessor("created_at", {
          header: "التوقيت",
          cell: (info) => (
            <span dir="ltr" className="font-mono text-xs text-muted-foreground tabular-nums">
              {formatCairoDateTime(info.getValue())}
            </span>
          ),
        }),
        helper.display({
          id: "inspect",
          header: "تفاصيل",
          cell: (info) => (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setSelected(info.row.original)}
            >
              <Eye size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>عرض</span>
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
          <h1 className="text-2xl font-bold text-foreground">سجل SMS وجسر الدفع</h1>
          <p className="text-sm text-muted-foreground">
            متابعة إشعارات Webhook الواردة وحالات المطابقة التلقائية.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => void loadData(statusFilter)}
          disabled={loading}
        >
          <RefreshCw size={18} strokeWidth={1.75} aria-hidden="true" />
          <span>تحديث</span>
        </Button>
      </div>

      <section aria-label="ملخص جسر SMS" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardDescription>آخر Webhook (القاهرة)</CardDescription>
            <CardTitle dir="ltr" className="font-mono text-base tabular-nums">
              {loading ? "—" : formatCairoDateTime(summary?.last_webhook_at_cairo ?? summary?.last_webhook_at)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>نجاح آخر 24 ساعة</CardDescription>
            <CardTitle dir="ltr" className="font-mono text-2xl tabular-nums">
              {loading ? "—" : (summary?.success_last_24h ?? 0)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>بانتظار المطابقة</CardDescription>
            <CardTitle dir="ltr" className="font-mono text-2xl tabular-nums">
              {loading ? "—" : (summary?.awaiting_match ?? 0)}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader>
            <CardDescription>أخطاء (24س / الإجمالي)</CardDescription>
            <CardTitle dir="ltr" className="font-mono text-2xl tabular-nums">
              {loading
                ? "—"
                : `${summary?.failures.last_24h ?? 0} / ${summary?.failures.total ?? 0}`}
            </CardTitle>
          </CardHeader>
        </Card>
      </section>

      <Tabs
        value={statusFilter}
        onValueChange={(value) => setStatusFilter(value as SmsFilter)}
      >
        <TabsList className="w-fit flex-wrap">
          <TabsTrigger value="all">الكل</TabsTrigger>
          <TabsTrigger value="success">مطابق</TabsTrigger>
          <TabsTrigger value="awaiting_match">بانتظار المطابقة</TabsTrigger>
          <TabsTrigger value="failed">فشل</TabsTrigger>
        </TabsList>
      </Tabs>

      {error ? (
        <Alert role="alert">
          <AlertCircle size={20} strokeWidth={1.75} aria-hidden="true" />
          <AlertTitle>تعذر تحميل السجل</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <AdminTable
        data={logs}
        columns={columns}
        loading={loading}
        caption="سجل رسائل SMS"
        emptyState={
          <AdminEmptyState
            icon={MessageSquareText}
            title="لا توجد رسائل مطابقة للفلتر"
            description="جرّب تغيير الفلتر أو انتظار وصول رسائل Webhook جديدة."
          />
        }
      />

      <Sheet open={selected !== null} onOpenChange={(open) => !open && setSelected(null)}>
        <SheetContent side="end" className="w-full max-w-lg overflow-y-auto">
          {selected ? (
            <>
              <SheetHeader>
                <SheetTitle>
                  تفاصيل رسالة{" "}
                  <span dir="ltr" className="font-mono tabular-nums">
                    #{selected.id}
                  </span>
                </SheetTitle>
                <SheetDescription>
                  القناة:{" "}
                  <span dir="ltr" className="font-mono">
                    {selected.channel}
                  </span>
                </SheetDescription>
              </SheetHeader>

              <div className="mt-4 flex flex-col gap-4">
                <CopyField
                  value={selected.content}
                  label="نص الرسالة الكامل"
                  dir="auto"
                  multiline
                />

                {selected.error_message ? (
                  <CopyField
                    value={selected.error_message}
                    label="رسالة الخطأ"
                    dir="ltr"
                    multiline
                  />
                ) : null}

                {selected.metadata ? (
                  <CopyField
                    value={JSON.stringify(selected.metadata, null, 2)}
                    label="البيانات الوصفية (JSON)"
                    dir="ltr"
                    multiline
                  />
                ) : null}
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </div>
  );
}
