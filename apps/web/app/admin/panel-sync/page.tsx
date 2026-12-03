"use client";

import * as React from "react";
import Link from "next/link";
import { createColumnHelper } from "@tanstack/react-table";
import {
  AlertCircle,
  AlertTriangle,
  ArrowUpLeft,
  RefreshCw,
  ShieldCheck,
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
import { InlineCopyButton } from "@/components/admin/copy-field";
import { AdminEmptyState } from "@/components/admin/empty-state";
import { StatusPill } from "@/components/admin/status-pill";
import type { AdminPanelSyncError } from "@/components/admin/types";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

const EMPTY_ERRORS: AdminPanelSyncError[] = [];
const helper = createColumnHelper<AdminTableFeatures, AdminPanelSyncError>();

export default function AdminPanelSyncPage() {
  const { handleUnauthorized } = useAdminSession();
  const [rows, setRows] = React.useState<AdminPanelSyncError[]>(EMPTY_ERRORS);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const loadSync = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminFetch<{ data: AdminPanelSyncError[] }>(
        "ops/panel-sync",
        { onUnauthorized: handleUnauthorized },
      );
      setRows(res.data ?? EMPTY_ERRORS);
    } catch (err) {
      if (err instanceof AdminProxyError && err.status === 401) return;
      setError(
        err instanceof Error ? err.message : "تعذر فحص حالة مزامنة Marzban.",
      );
    } finally {
      setLoading(false);
    }
  }, [handleUnauthorized]);

  React.useEffect(() => {
    void loadSync();
  }, [loadSync]);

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
            <span dir="ltr" className="font-mono text-xs font-bold">
              {info.getValue()}
            </span>
          ),
        }),
        helper.accessor("marzban_username", {
          header: "معرّف Marzban",
          cell: (info) => (
            <span dir="ltr" className="font-mono text-xs text-muted-foreground">
              {info.getValue() ?? "—"}
            </span>
          ),
        }),
        helper.accessor("last_panel_sync_error", {
          header: "رسالة الخطأ",
          cell: (info) => (
            <div className="flex max-w-md items-center justify-between gap-2">
              <span dir="ltr" className="truncate font-mono text-xs text-red-800 dark:text-red-300">
                {info.getValue()}
              </span>
              <InlineCopyButton value={info.getValue()} label="نسخ" />
            </div>
          ),
        }),
        helper.accessor("last_panel_synced_at", {
          header: "آخر محاولة",
          cell: (info) => (
            <span dir="ltr" className="font-mono text-xs text-muted-foreground tabular-nums">
              {formatCairoDateTime(info.getValue())}
            </span>
          ),
        }),
        helper.display({
          id: "account-link",
          header: "الحساب",
          cell: (info) => (
            <Button asChild size="sm" variant="outline">
              <Link href={`/accounts?q=${encodeURIComponent(info.row.original.username)}`}>
                <span>فحص</span>
                <ArrowUpLeft size={14} strokeWidth={1.75} aria-hidden="true" />
              </Link>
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
          <h1 className="text-2xl font-bold text-foreground">مزامنة Marzban</h1>
          <p className="text-sm text-muted-foreground">
            مراقبة أخطاء المزامنة بين نظام الاستحقاق ولوحة Marzban.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {!loading ? (
            rows.length === 0 ? (
              <StatusPill tone="success" label="المزامنة سليمة" pulse />
            ) : (
              <StatusPill
                tone="error"
                label={`${rows.length} أخطاء مزامنة`}
              />
            )
          ) : null}
          <Button
            type="button"
            variant="outline"
            onClick={() => void loadSync()}
            disabled={loading}
          >
            <RefreshCw size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>تحديث</span>
          </Button>
        </div>
      </div>

      {error ? (
        <Alert role="alert">
          <AlertCircle size={20} strokeWidth={1.75} aria-hidden="true" />
          <AlertTitle>تعذر تحميل حالة المزامنة</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      {!loading && rows.length > 0 ? (
        <Alert>
          <AlertTriangle size={20} strokeWidth={1.75} className="text-amber-700 dark:text-gold" aria-hidden="true" />
          <AlertTitle>توجد حسابات بحاجة إلى متابعة</AlertTitle>
          <AlertDescription>
            راجع رسائل الخطأ أدناه أو افتح ملف العميل للتحقق من اسم مستخدم Marzban وصلاحية العقدة.
          </AlertDescription>
        </Alert>
      ) : null}

      <AdminTable
        data={rows}
        columns={columns}
        loading={loading}
        caption="أخطاء مزامنة Marzban"
        emptyState={
          <AdminEmptyState
            icon={ShieldCheck}
            title="جميع الحسابات متزامنة بنجاح"
            description="لا توجد أخطاء مسجلة في الاتصال بلوحة Marzban."
          />
        }
      />
    </div>
  );
}
