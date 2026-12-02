"use client";

import * as React from "react";
import { createColumnHelper } from "@tanstack/react-table";
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Eye,
  RefreshCw,
  Search,
  Users,
  X,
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
import { CopyField } from "@/components/admin/copy-field";
import { AdminEmptyState } from "@/components/admin/empty-state";
import { StatusPill } from "@/components/admin/status-pill";
import type { AdminAccount, PaginationMeta } from "@/components/admin/types";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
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

const EMPTY_ACCOUNTS: AdminAccount[] = [];
const helper = createColumnHelper<AdminTableFeatures, AdminAccount>();

export default function AdminAccountsPage() {
  const { handleUnauthorized } = useAdminSession();
  const [accounts, setAccounts] =
    React.useState<AdminAccount[]>(EMPTY_ACCOUNTS);
  const [meta, setMeta] = React.useState<PaginationMeta>({
    current_page: 1,
    last_page: 1,
    per_page: 40,
    total: 0,
  });
  const [searchInput, setSearchInput] = React.useState("");
  const [activeQuery, setActiveQuery] = React.useState("");
  const [page, setPage] = React.useState(1);
  const [initialized, setInitialized] = React.useState(false);

  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [selected, setSelected] = React.useState<AdminAccount | null>(null);

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialQ = params.get("q")?.trim() ?? "";
    const initialPageRaw = Number(params.get("page") ?? "1");
    const initialPage =
      Number.isInteger(initialPageRaw) && initialPageRaw > 0
        ? initialPageRaw
        : 1;
    setSearchInput(initialQ);
    setActiveQuery(initialQ);
    setPage(initialPage);
    setInitialized(true);
  }, []);

  const syncUrl = React.useCallback((q: string, nextPage: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (nextPage > 1) params.set("page", String(nextPage));
    const qs = params.toString();
    const nextUrl = qs
      ? `${window.location.pathname}?${qs}`
      : window.location.pathname;
    window.history.replaceState(null, "", nextUrl);
  }, []);

  const loadAccounts = React.useCallback(
    async (q: string, targetPage: number) => {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      params.set("page", String(targetPage));

      try {
        const res = await adminFetch<{
          data: AdminAccount[];
          meta?: PaginationMeta;
        }>(`accounts?${params.toString()}`, {
          onUnauthorized: handleUnauthorized,
        });
        setAccounts(res.data ?? EMPTY_ACCOUNTS);
        if (res.meta) {
          setMeta(res.meta);
        } else {
          setMeta({
            current_page: targetPage,
            last_page: 1,
            per_page: 40,
            total: (res.data ?? []).length,
          });
        }
      } catch (err) {
        if (err instanceof AdminProxyError && err.status === 401) return;
        setError(
          err instanceof Error ? err.message : "تعذر تحميل حسابات العملاء.",
        );
      } finally {
        setLoading(false);
      }
    },
    [handleUnauthorized],
  );

  React.useEffect(() => {
    if (!initialized) return;
    void loadAccounts(activeQuery, page);
  }, [initialized, activeQuery, page, loadAccounts]);

  function handleSearchSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = searchInput.trim();
    setActiveQuery(trimmed);
    setPage(1);
    syncUrl(trimmed, 1);
  }

  function handleClearSearch() {
    setSearchInput("");
    setActiveQuery("");
    setPage(1);
    syncUrl("", 1);
  }

  function goToPage(nextPage: number) {
    setPage(nextPage);
    syncUrl(activeQuery, nextPage);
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
          cell: (info) => {
            const acc = info.row.original;
            return (
              <div className="flex flex-wrap items-center gap-2">
                <span
                  dir="ltr"
                  className="font-mono text-xs font-bold [unicode-bidi:isolate]"
                >
                  {acc.username}
                </span>
                {acc.is_admin ? (
                  <Badge variant="secondary">مشرف</Badge>
                ) : null}
              </div>
            );
          },
        }),
        helper.display({
          id: "contact",
          header: "التواصل والتحقق",
          cell: (info) => {
            const acc = info.row.original;
            return (
              <div className="flex flex-col gap-1 text-xs">
                {acc.email ? (
                  <div className="flex items-center gap-1.5">
                    <span
                      dir="ltr"
                      className="font-mono text-foreground [unicode-bidi:isolate]"
                    >
                      {acc.email}
                    </span>
                    <StatusPill
                      tone={acc.email_verified ? "success" : "neutral"}
                      label={acc.email_verified ? "مؤكد" : "غير مؤكد"}
                    />
                  </div>
                ) : null}
                {acc.phone ? (
                  <div className="flex items-center gap-1.5">
                    <span
                      dir="ltr"
                      className="font-mono text-muted-foreground [unicode-bidi:isolate]"
                    >
                      {acc.phone}
                    </span>
                    <StatusPill
                      tone={acc.phone_verified ? "success" : "neutral"}
                      label={acc.phone_verified ? "مؤكد" : "غير مؤكد"}
                    />
                  </div>
                ) : null}
                {!acc.email && !acc.phone ? (
                  <span className="text-muted-foreground">—</span>
                ) : null}
              </div>
            );
          },
        }),
        helper.accessor("wallet_balance_egp", {
          header: "رصيد المحفظة",
          cell: (info) => (
            <span
              dir="ltr"
              className="font-mono font-bold tabular-nums [unicode-bidi:isolate]"
            >
              {info.getValue()} EGP
            </span>
          ),
        }),
        helper.display({
          id: "entitlements",
          header: "الاشتراكات",
          cell: (info) => {
            const acc = info.row.original;
            return (
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <StatusPill
                  tone={acc.active_entitlements_count > 0 ? "success" : "neutral"}
                  label={`${acc.active_entitlements_count} نشط`}
                />
                {acc.queued_entitlements_count > 0 ? (
                  <StatusPill
                    tone="warning"
                    label={`${acc.queued_entitlements_count} منتظر`}
                  />
                ) : null}
              </div>
            );
          },
        }),
        helper.display({
          id: "marzban",
          header: "حالة Marzban",
          cell: (info) => {
            const acc = info.row.original;
            if (acc.last_panel_sync_error) {
              return <StatusPill tone="error" label="خطأ مزامنة" />;
            }
            if (acc.marzban_username) {
              return (
                <div className="flex flex-col gap-0.5">
                  <StatusPill tone="success" label="مربوط" />
                  <span
                    dir="ltr"
                    className="font-mono text-[11px] text-muted-foreground [unicode-bidi:isolate]"
                  >
                    {acc.marzban_username}
                  </span>
                </div>
              );
            }
            return <StatusPill tone="neutral" label="غير مربوط" />;
          },
        }),
        helper.display({
          id: "actions",
          header: "إجراءات",
          cell: (info) => (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setSelected(info.row.original)}
            >
              <Eye size={15} strokeWidth={1.75} aria-hidden="true" />
              <span>تفاصيل</span>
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
          <h1 className="text-2xl font-bold text-foreground">حسابات العملاء</h1>
          <p className="text-sm text-muted-foreground">
            البحث في الحسابات، التحقق من المحافظ، وحالة الربط مع Marzban.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          onClick={() => void loadAccounts(activeQuery, page)}
          disabled={loading}
        >
          <RefreshCw size={18} strokeWidth={1.75} aria-hidden="true" />
          <span>تحديث</span>
        </Button>
      </div>

      <form
        onSubmit={handleSearchSubmit}
        className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card p-3"
      >
        <div className="relative min-w-[240px] flex-1">
          <Search
            size={18}
            strokeWidth={1.75}
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 start-3 my-auto text-muted-foreground"
          />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="ابحث باسم المستخدم، البريد، الهاتف، أو معرف Marzban..."
            aria-label="بحث في حسابات العملاء"
            className="ps-10"
          />
        </div>
        <Button type="submit" variant="interactive" className="font-bold">
          بحث
        </Button>
        {activeQuery || searchInput ? (
          <Button type="button" variant="outline" onClick={handleClearSearch}>
            <X size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>مسح</span>
          </Button>
        ) : null}
        <span className="ms-auto text-xs text-muted-foreground">
          الإجمالي:{" "}
          <span dir="ltr" className="font-mono font-bold tabular-nums">
            {meta.total}
          </span>
        </span>
      </form>

      {error ? (
        <Alert role="alert">
          <AlertCircle size={20} strokeWidth={1.75} aria-hidden="true" />
          <AlertTitle>تعذر تحميل الحسابات</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <AdminTable
        data={accounts}
        columns={columns}
        loading={loading}
        caption="جدول حسابات العملاء"
        emptyState={
          <AdminEmptyState
            icon={Users}
            title="لا توجد حسابات مطابقة"
            description={
              activeQuery
                ? `لم يتم العثور على نتائج للبحث "${activeQuery}".`
                : "لم يتم تسجيل أي عملاء بعد."
            }
          />
        }
      />

      {meta.last_page > 1 ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-4 py-3 text-sm">
          <span className="text-muted-foreground">
            صفحة{" "}
            <span dir="ltr" className="font-mono font-bold tabular-nums">
              {meta.current_page}
            </span>{" "}
            من{" "}
            <span dir="ltr" className="font-mono font-bold tabular-nums">
              {meta.last_page}
            </span>
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={loading || meta.current_page <= 1}
              onClick={() => goToPage(meta.current_page - 1)}
            >
              <ChevronRight size={16} strokeWidth={1.75} aria-hidden="true" />
              <span>السابق</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={loading || meta.current_page >= meta.last_page}
              onClick={() => goToPage(meta.current_page + 1)}
            >
              <span>التالي</span>
              <ChevronLeft size={16} strokeWidth={1.75} aria-hidden="true" />
            </Button>
          </div>
        </div>
      ) : null}

      <Sheet
        open={selected !== null}
        onOpenChange={(open) => !open && setSelected(null)}
      >
        <SheetContent side="end" className="w-full max-w-md overflow-y-auto">
          {selected ? (
            <>
              <SheetHeader>
                <SheetTitle>
                  ملف العميل{" "}
                  <span
                    dir="ltr"
                    className="font-mono [unicode-bidi:isolate]"
                  >
                    {selected.username}
                  </span>
                </SheetTitle>
                <SheetDescription>
                  بيانات الحساب، المحفظة، وآخر اشتراك مسجل.
                </SheetDescription>
              </SheetHeader>

              <div className="mt-4 flex flex-col gap-4">
                <div className="grid grid-cols-2 gap-3 rounded-lg border border-border bg-muted/40 p-3 text-sm">
                  <div>
                    <span className="block text-xs text-muted-foreground">
                      الرصيد
                    </span>
                    <span dir="ltr" className="font-mono font-bold tabular-nums">
                      {selected.wallet_balance_egp} EGP
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-muted-foreground">
                      الاشتراكات النشطة
                    </span>
                    <span dir="ltr" className="font-mono font-bold tabular-nums">
                      {selected.active_entitlements_count} (منتظر:{" "}
                      {selected.queued_entitlements_count})
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-muted-foreground">
                      تاريخ الإنشاء
                    </span>
                    <span
                      dir="ltr"
                      className="font-mono text-xs tabular-nums text-foreground"
                    >
                      {formatCairoDateTime(selected.created_at)}
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs text-muted-foreground">
                      آخر مزامنة
                    </span>
                    <span
                      dir="ltr"
                      className="font-mono text-xs tabular-nums text-foreground"
                    >
                      {formatCairoDateTime(selected.last_panel_synced_at)}
                    </span>
                  </div>
                </div>

                {selected.email ? (
                  <div className="flex flex-col gap-1.5">
                    <Label>البريد الإلكتروني</Label>
                    <CopyField value={selected.email} label="نسخ البريد" />
                  </div>
                ) : null}

                {selected.phone ? (
                  <div className="flex flex-col gap-1.5">
                    <Label>رقم الهاتف</Label>
                    <CopyField value={selected.phone} label="نسخ الهاتف" />
                  </div>
                ) : null}

                {selected.marzban_username ? (
                  <div className="flex flex-col gap-1.5">
                    <Label>معرف Marzban</Label>
                    <CopyField
                      value={selected.marzban_username}
                      label="نسخ معرف Marzban"
                    />
                  </div>
                ) : null}

                {selected.last_panel_sync_error ? (
                  <Alert
                    role="alert"
                    className="border-red-700/30 bg-red-500/10 text-red-900 dark:text-red-200"
                  >
                    <AlertCircle size={18} strokeWidth={1.75} aria-hidden="true" />
                    <AlertTitle>خطأ مزامنة Panel</AlertTitle>
                    <AlertDescription dir="ltr" className="font-mono text-xs">
                      {selected.last_panel_sync_error}
                    </AlertDescription>
                  </Alert>
                ) : null}

                {selected.latest_entitlement ? (
                  <div className="rounded-lg border border-border bg-card p-3">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-sm font-bold text-foreground">
                        آخر اشتراك
                      </span>
                      <StatusPill
                        tone={
                          selected.latest_entitlement.status === "active"
                            ? "success"
                            : "neutral"
                        }
                        label={selected.latest_entitlement.status}
                      />
                    </div>
                    <div className="flex flex-col gap-1 text-xs text-muted-foreground">
                      <div>
                        الباقة:{" "}
                        <span className="font-medium text-foreground">
                          {selected.latest_entitlement.package_name ?? "—"}
                        </span>
                      </div>
                      <div>
                        الاستهلاك:{" "}
                        <span dir="ltr" className="font-mono tabular-nums text-foreground">
                          {selected.latest_entitlement.traffic_used_gb ?? 0} /{" "}
                          {selected.latest_entitlement.traffic_quota_gb ?? 0} GB
                        </span>
                      </div>
                      <div>
                        الانتهاء:{" "}
                        <span dir="ltr" className="font-mono tabular-nums text-foreground">
                          {formatCairoDateTime(
                            selected.latest_entitlement.ends_at,
                          )}
                        </span>
                      </div>
                    </div>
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
