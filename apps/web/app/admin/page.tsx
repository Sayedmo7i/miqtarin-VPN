"use client";

import * as React from "react";
import Link from "next/link";
import { createColumnHelper } from "@tanstack/react-table";
import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowUpLeft,
  CheckCircle2,
  MessageSquareText,
  RefreshCw,
  ShieldCheck,
  Wallet,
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
import { InlineCopyButton } from "@/components/admin/copy-field";
import { AdminEmptyState } from "@/components/admin/empty-state";
import {
  rechargeStatusMeta,
  smsStatusMeta,
  StatusPill,
} from "@/components/admin/status-pill";
import type {
  AdminDashboardData,
  AdminPanelSyncError,
  AdminRecharge,
  AdminSmsLog,
} from "@/components/admin/types";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const EMPTY_RECHARGES: AdminRecharge[] = [];
const EMPTY_SMS: AdminSmsLog[] = [];
const EMPTY_SYNC_ERRORS: AdminPanelSyncError[] = [];

const rechargeHelper = createColumnHelper<AdminTableFeatures, AdminRecharge>();
const pendingRechargeColumns = rechargeHelper.columns([
  rechargeHelper.accessor("id", {
    header: "#",
    cell: (info) => (
      <span dir="ltr" className="font-mono text-xs tabular-nums">
        #{info.getValue()}
      </span>
    ),
  }),
  rechargeHelper.accessor("username", {
    header: "المستخدم",
    cell: (info) => (
      <span dir="ltr" className="font-mono text-xs [unicode-bidi:isolate]">
        {info.getValue() ?? `#${info.row.original.user_id}`}
      </span>
    ),
  }),
  rechargeHelper.accessor("gateway_code", {
    header: "البوابة",
    cell: (info) => <span>{formatGatewayLabel(info.getValue())}</span>,
  }),
  rechargeHelper.accessor("amount_egp", {
    header: "المبلغ",
    cell: (info) => (
      <span dir="ltr" className="font-mono font-bold tabular-nums [unicode-bidi:isolate]">
        {info.getValue()} EGP
      </span>
    ),
  }),
  rechargeHelper.accessor("status", {
    header: "الحالة",
    cell: (info) => {
      const meta = rechargeStatusMeta(info.getValue());
      return <StatusPill tone={meta.tone} label={meta.label} />;
    },
  }),
  rechargeHelper.accessor("created_at", {
    header: "الوقت",
    cell: (info) => (
      <span dir="ltr" className="font-mono text-xs text-muted-foreground tabular-nums">
        {formatCairoDateTime(info.getValue())}
      </span>
    ),
  }),
]);

const smsHelper = createColumnHelper<AdminTableFeatures, AdminSmsLog>();
const recentSmsColumns = smsHelper.columns([
  smsHelper.accessor("sender", {
    header: "المرسل",
    cell: (info) => (
      <span dir="ltr" className="font-mono text-xs [unicode-bidi:isolate]">
        {info.getValue() ?? "—"}
      </span>
    ),
  }),
  smsHelper.accessor("content", {
    header: "النص",
    cell: (info) => (
      <div className="flex max-w-xs items-center justify-between gap-2">
        <span className="truncate text-xs">{info.getValue()}</span>
        <InlineCopyButton value={info.getValue()} label="نسخ" />
      </div>
    ),
  }),
  smsHelper.accessor("status", {
    header: "الحالة",
    cell: (info) => {
      const meta = smsStatusMeta(info.getValue());
      return <StatusPill tone={meta.tone} label={meta.label} />;
    },
  }),
  smsHelper.accessor("created_at", {
    header: "الوقت",
    cell: (info) => (
      <span dir="ltr" className="font-mono text-xs text-muted-foreground tabular-nums">
        {formatCairoDateTime(info.getValue())}
      </span>
    ),
  }),
]);

export default function AdminDashboardPage() {
  const { handleUnauthorized } = useAdminSession();
  const [data, setData] = React.useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const loadDashboard = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminFetch<{ data: AdminDashboardData }>("dashboard", {
        onUnauthorized: handleUnauthorized,
      });
      setData(res.data);
    } catch (err) {
      if (err instanceof AdminProxyError && err.status === 401) return;
      setError(
        err instanceof Error ? err.message : "تعذر تحميل بيانات لوحة التحكم.",
      );
    } finally {
      setLoading(false);
    }
  }, [handleUnauthorized]);

  React.useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const pendingRecharges = data?.pending_recharges ?? EMPTY_RECHARGES;
  const recentSms = data?.recent_sms ?? EMPTY_SMS;
  const syncErrors = data?.panel_sync_errors ?? EMPTY_SYNC_ERRORS;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">لوحة التحكم</h1>
          <p className="text-sm text-muted-foreground">
            مؤشرات الشحن، جسر الرسائل، ومزامنة Marzban في الوقت الفعلي.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => void loadDashboard()}
            disabled={loading}
          >
            <RefreshCw size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>تحديث</span>
          </Button>
          <Button asChild variant="interactive">
            <Link href="/packages">
              <span>إدارة الباقات</span>
              <ArrowUpLeft size={18} strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </Button>
        </div>
      </div>

      {error ? (
        <Alert role="alert">
          <AlertCircle size={20} strokeWidth={1.75} aria-hidden="true" />
          <AlertTitle>تعذر جلب المؤشرات</AlertTitle>
          <AlertDescription className="flex flex-wrap items-center justify-between gap-3">
            <span>{error}</span>
            <Button type="button" size="sm" variant="outline" onClick={() => void loadDashboard()}>
              إعادة المحاولة
            </Button>
          </AlertDescription>
        </Alert>
      ) : null}

      <section aria-label="مؤشرات الأداء" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription>شحن معلّق</CardDescription>
              <Wallet size={20} strokeWidth={1.75} className="text-pine dark:text-emerald" aria-hidden="true" />
            </div>
            <CardTitle dir="ltr" className="text-3xl font-bold tabular-nums [unicode-bidi:isolate]">
              {loading ? "—" : (data?.pending_count ?? 0)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Link
              href="/recharges"
              className="inline-flex items-center gap-1 text-xs font-medium text-pine hover:underline dark:text-emerald"
            >
              <span>مراجعة الطلبات</span>
              <ArrowUpLeft size={14} strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription>اشتراكات نشطة</CardDescription>
              <Activity size={20} strokeWidth={1.75} className="text-pine dark:text-emerald" aria-hidden="true" />
            </div>
            <CardTitle dir="ltr" className="text-3xl font-bold tabular-nums [unicode-bidi:isolate]">
              {loading ? "—" : (data?.active_entitlements_count ?? 0)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Link
              href="/accounts"
              className="inline-flex items-center gap-1 text-xs font-medium text-pine hover:underline dark:text-emerald"
            >
              <span>عرض الحسابات</span>
              <ArrowUpLeft size={14} strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription>أخطاء مزامنة Marzban</CardDescription>
              <AlertTriangle size={20} strokeWidth={1.75} className="text-amber-700 dark:text-gold" aria-hidden="true" />
            </div>
            <CardTitle dir="ltr" className="text-3xl font-bold tabular-nums [unicode-bidi:isolate]">
              {loading ? "—" : (data?.panel_error_count ?? 0)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Link
              href="/panel-sync"
              className="inline-flex items-center gap-1 text-xs font-medium text-pine hover:underline dark:text-emerald"
            >
              <span>فحص المزامنة</span>
              <ArrowUpLeft size={14} strokeWidth={1.75} aria-hidden="true" />
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardDescription>جسر SMS (24 ساعة)</CardDescription>
              <MessageSquareText size={20} strokeWidth={1.75} className="text-pine dark:text-emerald" aria-hidden="true" />
            </div>
            <CardTitle dir="ltr" className="text-3xl font-bold tabular-nums [unicode-bidi:isolate]">
              {loading ? "—" : (data?.sms_ops.success_last_24h ?? 0)}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>
              فشل:{" "}
              <strong dir="ltr" className="font-mono text-foreground tabular-nums">
                {data?.sms_ops.failures.last_24h ?? 0}
              </strong>
              {" · "}بانتظار:{" "}
              <strong dir="ltr" className="font-mono text-foreground tabular-nums">
                {data?.sms_ops.awaiting_match ?? 0}
              </strong>
            </span>
            <Link
              href="/sms-logs"
              className="font-medium text-pine hover:underline dark:text-emerald"
            >
              السجل
            </Link>
          </CardContent>
        </Card>
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-foreground">طلبات الشحن المعلّقة</h2>
            <Button asChild size="sm" variant="outline">
              <Link href="/recharges">عرض الكل</Link>
            </Button>
          </div>
          <AdminTable
            data={pendingRecharges}
            columns={pendingRechargeColumns}
            loading={loading}
            caption="طلبات الشحن المعلقة"
            emptyState={
              <AdminEmptyState
                icon={CheckCircle2}
                title="لا توجد طلبات شحن معلّقة"
                description="تمت مراجعة جميع تحويلات المحافظ الواردة."
              />
            }
          />
        </section>

        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-foreground">أحدث رسائل SMS</h2>
            <Button asChild size="sm" variant="outline">
              <Link href="/sms-logs">السجل الكامل</Link>
            </Button>
          </div>
          <AdminTable
            data={recentSms}
            columns={recentSmsColumns}
            loading={loading}
            caption="أحدث رسائل جسر الدفع"
            emptyState={
              <AdminEmptyState
                icon={MessageSquareText}
                title="لا توجد رسائل SMS حديثة"
                description="ستظهر هنا إشعارات بوابات الدفع الواردة عبر Webhook."
              />
            }
          />
        </section>
      </div>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-foreground">أخطاء مزامنة Marzban</h2>
          <Button asChild size="sm" variant="outline">
            <Link href="/panel-sync">عرض التفاصيل</Link>
          </Button>
        </div>

        {syncErrors.length === 0 && !loading ? (
          <AdminEmptyState
            icon={ShieldCheck}
            title="المزامنة سليمة"
            description="لا توجد حسابات مسجل بها أخطاء اتصال مع لوحة Marzban."
          />
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {syncErrors.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span dir="ltr" className="font-mono text-sm font-bold text-foreground">
                      {item.username}
                    </span>
                    {item.marzban_username ? (
                      <span dir="ltr" className="font-mono text-xs text-muted-foreground">
                        ({item.marzban_username})
                      </span>
                    ) : null}
                  </div>
                  <InlineCopyButton value={item.last_panel_sync_error} label="نسخ الخطأ" />
                </div>
                <p
                  dir="ltr"
                  className="rounded-md border border-border bg-muted/60 px-3 py-2 font-mono text-xs text-foreground [unicode-bidi:isolate]"
                >
                  {item.last_panel_sync_error}
                </p>
                <div className="text-xs text-muted-foreground">
                  آخر محاولة:{" "}
                  <span dir="ltr" className="font-mono tabular-nums">
                    {formatCairoDateTime(item.last_panel_synced_at)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
