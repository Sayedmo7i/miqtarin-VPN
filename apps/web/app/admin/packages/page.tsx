"use client";

import * as React from "react";
import { createColumnHelper } from "@tanstack/react-table";
import {
  AlertCircle,
  CheckCircle2,
  Package as PackageIcon,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { adminFetch, AdminProxyError } from "@/components/admin/admin-client";
import { useAdminSession } from "@/components/admin/admin-shell";
import {
  AdminTable,
  type AdminTableFeatures,
} from "@/components/admin/admin-table";
import { AdminEmptyState } from "@/components/admin/empty-state";
import { StatusPill } from "@/components/admin/status-pill";
import type { AdminPackage } from "@/components/admin/types";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const EMPTY_PACKAGES: AdminPackage[] = [];
const helper = createColumnHelper<AdminTableFeatures, AdminPackage>();

interface PackageFormState {
  name: string;
  description: string;
  traffic_quota_gb: string;
  duration_days: string;
  concurrent_connection_limit: string;
  price_egp: string;
  is_active: boolean;
  profile_type: string;
  profile_host: string;
  profile_port: string;
  profile_security: "reality" | "tls" | "none";
  profile_sni: string;
  profile_alpn: string;
  profile_fingerprint: string;
  profile_network: "" | "tcp" | "ws" | "grpc";
  profile_allow_insecure: boolean;
}

const DEFAULT_FORM: PackageFormState = {
  name: "",
  description: "",
  traffic_quota_gb: "100",
  duration_days: "30",
  concurrent_connection_limit: "2",
  price_egp: "99",
  is_active: true,
  profile_type: "vless",
  profile_host: "vpn.muqtaren.com",
  profile_port: "443",
  profile_security: "reality",
  profile_sni: "www.cloudflare.com",
  profile_alpn: "h2,http/1.1",
  profile_fingerprint: "chrome",
  profile_network: "tcp",
  profile_allow_insecure: false,
};

function toFormState(pkg: AdminPackage): PackageFormState {
  const security = pkg.connection_profile?.security;
  const network = pkg.connection_profile?.network;
  return {
    name: pkg.name,
    description: pkg.description ?? "",
    traffic_quota_gb: String(pkg.traffic_quota_gb),
    duration_days: String(pkg.duration_days),
    concurrent_connection_limit: String(pkg.concurrent_connection_limit),
    price_egp: String(pkg.price_egp),
    is_active: pkg.is_active,
    profile_type: pkg.connection_profile?.type || "vless",
    profile_host: pkg.connection_profile?.host ?? "",
    profile_port: String(pkg.connection_profile?.port ?? 443),
    profile_security:
      security === "tls" || security === "none" ? security : "reality",
    profile_sni: pkg.connection_profile?.sni ?? "",
    profile_alpn: pkg.connection_profile?.alpn ?? "",
    profile_fingerprint: pkg.connection_profile?.fingerprint ?? "",
    profile_network:
      network === "tcp" || network === "ws" || network === "grpc"
        ? network
        : "",
    profile_allow_insecure: Boolean(pkg.connection_profile?.allow_insecure),
  };
}

export default function AdminPackagesPage() {
  const { handleUnauthorized } = useAdminSession();
  const [packages, setPackages] = React.useState<AdminPackage[]>(EMPTY_PACKAGES);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<AdminPackage | null>(null);
  const [form, setForm] = React.useState<PackageFormState>(DEFAULT_FORM);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<
    Record<string, string[]>
  >({});
  const [saving, setSaving] = React.useState(false);

  const [deleting, setDeleting] = React.useState<AdminPackage | null>(null);
  const [deletingBusy, setDeletingBusy] = React.useState(false);

  const loadPackages = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminFetch<{ data: AdminPackage[] }>("packages", {
        onUnauthorized: handleUnauthorized,
      });
      setPackages(res.data ?? EMPTY_PACKAGES);
    } catch (err) {
      if (err instanceof AdminProxyError && err.status === 401) return;
      setError(err instanceof Error ? err.message : "تعذر تحميل الباقات.");
    } finally {
      setLoading(false);
    }
  }, [handleUnauthorized]);

  React.useEffect(() => {
    void loadPackages();
  }, [loadPackages]);

  function openCreate() {
    setEditing(null);
    setForm(DEFAULT_FORM);
    setFormError(null);
    setFieldErrors({});
    setFormOpen(true);
  }

  function openEdit(pkg: AdminPackage) {
    setEditing(pkg);
    setForm(toFormState(pkg));
    setFormError(null);
    setFieldErrors({});
    setFormOpen(true);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    setFormError(null);
    setFieldErrors({});

    const quota = Number(form.traffic_quota_gb);
    const duration = Number(form.duration_days);
    const limit = Number(form.concurrent_connection_limit);
    const price = Number(form.price_egp);
    const port = Number(form.profile_port);

    if (!form.name.trim()) {
      setFormError("اسم الباقة مطلوب.");
      return;
    }
    if (!Number.isInteger(quota) || quota < 1) {
      setFormError("حصة البيانات يجب أن تكون رقماً صحيحاً لا يقل عن 1 GB.");
      return;
    }
    if (!Number.isInteger(duration) || duration < 1) {
      setFormError("المدة بالأيام يجب أن تكون 1 يوم على الأقل.");
      return;
    }
    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      setFormError("حد الأجهزة المتزامنة يجب أن يكون بين 1 و 100.");
      return;
    }
    if (!Number.isInteger(price) || price < 0) {
      setFormError("السعر بالجنيه يجب أن يكون رقماً صحيحاً (0 أو أكثر).");
      return;
    }
    if (!form.profile_host.trim()) {
      setFormError("مضيف الاتصال (Host) مطلوب.");
      return;
    }
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      setFormError("منفذ الاتصال (Port) يجب أن يكون بين 1 و 65535.");
      return;
    }
    if (
      (form.profile_security === "tls" ||
        form.profile_security === "reality") &&
      !form.profile_sni.trim()
    ) {
      setFormError("حقل SNI مطلوب عند اختيار أمان TLS أو REALITY.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      description: form.description.trim() ? form.description.trim() : null,
      traffic_quota_gb: quota,
      duration_days: duration,
      concurrent_connection_limit: limit,
      price_egp: price,
      is_active: form.is_active,
      profile_type: form.profile_type.trim() || "vless",
      profile_host: form.profile_host.trim(),
      profile_port: port,
      profile_security: form.profile_security,
      profile_sni: form.profile_sni.trim() ? form.profile_sni.trim() : null,
      profile_alpn: form.profile_alpn.trim() ? form.profile_alpn.trim() : null,
      profile_fingerprint: form.profile_fingerprint.trim()
        ? form.profile_fingerprint.trim()
        : null,
      profile_network: form.profile_network ? form.profile_network : null,
      profile_allow_insecure: form.profile_allow_insecure,
    };

    setSaving(true);
    try {
      if (editing) {
        await adminFetch<{ data: AdminPackage }>(`packages/${editing.id}`, {
          method: "PUT",
          body: payload,
          onUnauthorized: handleUnauthorized,
        });
        setFeedback(`تم تحديث الباقة "${payload.name}" بنجاح.`);
      } else {
        await adminFetch<{ data: AdminPackage }>("packages", {
          method: "POST",
          body: payload,
          onUnauthorized: handleUnauthorized,
        });
        setFeedback(`تم إنشاء الباقة "${payload.name}" بنجاح.`);
      }
      setFormOpen(false);
      await loadPackages();
    } catch (err) {
      if (err instanceof AdminProxyError && err.status === 401) return;
      if (err instanceof AdminProxyError) {
        setFormError(err.message);
        if (err.errors) {
          setFieldErrors(err.errors);
        }
      } else {
        setFormError("تعذر حفظ بيانات الباقة.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!deleting || deletingBusy) return;
    setDeletingBusy(true);
    setError(null);
    setFeedback(null);

    try {
      await adminFetch<void>(`packages/${deleting.id}`, {
        method: "DELETE",
        onUnauthorized: handleUnauthorized,
      });
      setFeedback(`تم حذف الباقة "${deleting.name}".`);
      setDeleting(null);
      await loadPackages();
    } catch (err) {
      if (err instanceof AdminProxyError && err.status === 401) return;
      setError(err instanceof Error ? err.message : "تعذر حذف الباقة.");
      setDeleting(null);
    } finally {
      setDeletingBusy(false);
    }
  }

  const columns = React.useMemo(
    () =>
      helper.columns([
        helper.accessor("name", {
          header: "الباقة",
          cell: (info) => (
            <div className="flex flex-col">
              <span className="font-bold text-foreground">{info.getValue()}</span>
              {info.row.original.description ? (
                <span className="max-w-xs truncate text-xs text-muted-foreground">
                  {info.row.original.description}
                </span>
              ) : null}
            </div>
          ),
        }),
        helper.display({
          id: "specs",
          header: "الحصة والمدة",
          cell: (info) => {
            const pkg = info.row.original;
            return (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span
                  dir="ltr"
                  className="rounded bg-muted px-2 py-0.5 font-mono font-bold tabular-nums"
                >
                  {pkg.traffic_quota_gb} GB
                </span>
                <span className="text-muted-foreground">
                  {pkg.duration_days} يوم · {pkg.concurrent_connection_limit} أجهزة
                </span>
              </div>
            );
          },
        }),
        helper.accessor("price_egp", {
          header: "السعر",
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
          id: "profile",
          header: "بروفيل الاتصال",
          cell: (info) => {
            const profile = info.row.original.connection_profile;
            return (
              <div className="flex flex-col gap-0.5 text-xs">
                <span
                  dir="ltr"
                  className="font-mono text-foreground [unicode-bidi:isolate]"
                >
                  {profile?.type?.toUpperCase() || "VLESS"} ·{" "}
                  {profile?.host}:{profile?.port}
                </span>
                <span
                  dir="ltr"
                  className="font-mono text-muted-foreground [unicode-bidi:isolate]"
                >
                  {profile?.security}
                  {profile?.network ? ` / ${profile.network}` : ""}
                  {profile?.sni ? ` · ${profile.sni}` : ""}
                </span>
              </div>
            );
          },
        }),
        helper.accessor("is_active", {
          header: "الحالة",
          cell: (info) =>
            info.getValue() ? (
              <StatusPill tone="success" label="نشطة" />
            ) : (
              <StatusPill tone="neutral" label="متوقفة" />
            ),
        }),
        helper.display({
          id: "actions",
          header: "إجراءات",
          cell: (info) => {
            const pkg = info.row.original;
            return (
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => openEdit(pkg)}
                >
                  <Pencil size={15} strokeWidth={1.75} aria-hidden="true" />
                  <span>تعديل</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setDeleting(pkg)}
                  className="border-red-700/35 text-red-800 hover:bg-red-500/10 dark:border-red-400/35 dark:text-red-300"
                >
                  <Trash2 size={15} strokeWidth={1.75} aria-hidden="true" />
                  <span>حذف</span>
                </Button>
              </div>
            );
          },
        }),
      ]),
    [],
  );

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">إدارة الباقات</h1>
          <p className="text-sm text-muted-foreground">
            إنشاء وتعديل الباقات وإعدادات بروفيل الاتصال (VLESS / REALITY / TLS).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => void loadPackages()}
            disabled={loading}
          >
            <RefreshCw size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>تحديث</span>
          </Button>
          <Button
            type="button"
            variant="interactive"
            onClick={openCreate}
            className="font-bold"
          >
            <Plus size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>باقة جديدة</span>
          </Button>
        </div>
      </div>

      {feedback ? (
        <Alert role="status">
          <CheckCircle2
            size={20}
            strokeWidth={1.75}
            className="text-pine dark:text-emerald"
            aria-hidden="true"
          />
          <AlertTitle>تم التنفيذ</AlertTitle>
          <AlertDescription>{feedback}</AlertDescription>
        </Alert>
      ) : null}

      {error ? (
        <Alert role="alert">
          <AlertCircle size={20} strokeWidth={1.75} aria-hidden="true" />
          <AlertTitle>تعذر تحميل الباقات</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <AdminTable
        data={packages}
        columns={columns}
        loading={loading}
        caption="جدول باقات الاشتراك"
        emptyState={
          <AdminEmptyState
            icon={PackageIcon}
            title="لا توجد باقات مضافة"
            description="أضف أول باقة ليتمكن العملاء من الشراء والاشتراك عبر المنصة."
            action={
              <Button
                type="button"
                variant="interactive"
                onClick={openCreate}
                className="font-bold"
              >
                <Plus size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>إضافة باقة</span>
              </Button>
            }
          />
        }
      />

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[90dvh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editing ? `تعديل الباقة: ${editing.name}` : "إضافة باقة جديدة"}
            </DialogTitle>
            <DialogDescription>
              أدخل تفاصيل الحصة والسعر وبروفيل التوصيل المطابق لخادم Marzban.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            {formError ? (
              <Alert
                role="alert"
                className="border-red-700/30 bg-red-500/10 text-red-900 dark:text-red-200"
              >
                <AlertCircle size={18} strokeWidth={1.75} aria-hidden="true" />
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            ) : null}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <Label htmlFor="pkg-name">اسم الباقة</Label>
                <Input
                  id="pkg-name"
                  value={form.name}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="مثال: باقة التصفح السريع"
                  disabled={saving}
                />
                {fieldErrors.name?.[0] ? (
                  <p className="text-xs text-red-700 dark:text-red-300">
                    {fieldErrors.name[0]}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <Label htmlFor="pkg-description">الوصف (اختياري)</Label>
                <textarea
                  id="pkg-description"
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, description: e.target.value }))
                  }
                  disabled={saving}
                  className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
                  placeholder="وصف مختصر يظهر في صفحة الباقات."
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="pkg-quota">حصة البيانات (GB)</Label>
                <Input
                  id="pkg-quota"
                  type="number"
                  min={1}
                  dir="ltr"
                  value={form.traffic_quota_gb}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      traffic_quota_gb: e.target.value,
                    }))
                  }
                  disabled={saving}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="pkg-duration">المدة (أيام)</Label>
                <Input
                  id="pkg-duration"
                  type="number"
                  min={1}
                  dir="ltr"
                  value={form.duration_days}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      duration_days: e.target.value,
                    }))
                  }
                  disabled={saving}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="pkg-limit">الأجهزة المتزامنة (1 - 100)</Label>
                <Input
                  id="pkg-limit"
                  type="number"
                  min={1}
                  max={100}
                  dir="ltr"
                  value={form.concurrent_connection_limit}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      concurrent_connection_limit: e.target.value,
                    }))
                  }
                  disabled={saving}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="pkg-price">السعر (EGP)</Label>
                <Input
                  id="pkg-price"
                  type="number"
                  min={0}
                  dir="ltr"
                  value={form.price_egp}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, price_egp: e.target.value }))
                  }
                  disabled={saving}
                />
              </div>
            </div>

            <div className="border-t border-border pt-4">
              <h3 className="mb-3 text-sm font-bold text-foreground">
                إعدادات بروفيل الاتصال
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="pkg-profile-type">البروتوكول</Label>
                  <select
                    id="pkg-profile-type"
                    dir="ltr"
                    value={form.profile_type}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        profile_type: e.target.value,
                      }))
                    }
                    disabled={saving}
                    className="min-h-11 rounded-md border border-input bg-card px-3 font-mono text-sm text-foreground"
                  >
                    <option value="vless">vless</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="pkg-profile-security">طبقة الأمان</Label>
                  <select
                    id="pkg-profile-security"
                    dir="ltr"
                    value={form.profile_security}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        profile_security: e.target
                          .value as PackageFormState["profile_security"],
                      }))
                    }
                    disabled={saving}
                    className="min-h-11 rounded-md border border-input bg-card px-3 font-mono text-sm text-foreground"
                  >
                    <option value="reality">reality</option>
                    <option value="tls">tls</option>
                    <option value="none">none</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="pkg-profile-host">المضيف (Host)</Label>
                  <Input
                    id="pkg-profile-host"
                    dir="ltr"
                    value={form.profile_host}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        profile_host: e.target.value,
                      }))
                    }
                    placeholder="vpn.muqtaren.com"
                    disabled={saving}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="pkg-profile-port">المنفذ (Port)</Label>
                  <Input
                    id="pkg-profile-port"
                    type="number"
                    min={1}
                    max={65535}
                    dir="ltr"
                    value={form.profile_port}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        profile_port: e.target.value,
                      }))
                    }
                    disabled={saving}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="pkg-profile-sni">
                    SNI{" "}
                    {form.profile_security === "none"
                      ? "(اختياري)"
                      : "(مطلوب مع TLS/REALITY)"}
                  </Label>
                  <Input
                    id="pkg-profile-sni"
                    dir="ltr"
                    value={form.profile_sni}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        profile_sni: e.target.value,
                      }))
                    }
                    placeholder="www.cloudflare.com"
                    disabled={saving}
                  />
                  {fieldErrors.profile_sni?.[0] ? (
                    <p className="text-xs text-red-700 dark:text-red-300">
                      {fieldErrors.profile_sni[0]}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="pkg-profile-network">النقل (Network)</Label>
                  <select
                    id="pkg-profile-network"
                    dir="ltr"
                    value={form.profile_network}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        profile_network: e.target
                          .value as PackageFormState["profile_network"],
                      }))
                    }
                    disabled={saving}
                    className="min-h-11 rounded-md border border-input bg-card px-3 font-mono text-sm text-foreground"
                  >
                    <option value="">افتراضي</option>
                    <option value="tcp">tcp</option>
                    <option value="ws">ws</option>
                    <option value="grpc">grpc</option>
                  </select>
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="pkg-profile-alpn">ALPN (اختياري)</Label>
                  <Input
                    id="pkg-profile-alpn"
                    dir="ltr"
                    value={form.profile_alpn}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        profile_alpn: e.target.value,
                      }))
                    }
                    placeholder="h2,http/1.1"
                    disabled={saving}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="pkg-profile-fp">Fingerprint (اختياري)</Label>
                  <Input
                    id="pkg-profile-fp"
                    dir="ltr"
                    value={form.profile_fingerprint}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        profile_fingerprint: e.target.value,
                      }))
                    }
                    placeholder="chrome"
                    disabled={saving}
                  />
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-6">
                <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-foreground">
                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        is_active: e.target.checked,
                      }))
                    }
                    disabled={saving}
                    className="size-4 accent-pine"
                  />
                  <span>الباقة نشطة ومتاحة للعملاء</span>
                </label>

                <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-foreground">
                  <input
                    type="checkbox"
                    checked={form.profile_allow_insecure}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        profile_allow_insecure: e.target.checked,
                      }))
                    }
                    disabled={saving}
                    className="size-4 accent-pine"
                  />
                  <span dir="ltr" className="font-mono text-xs">
                    allow_insecure
                  </span>
                </label>
              </div>
            </div>

            <DialogFooter className="border-t border-border pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setFormOpen(false)}
                disabled={saving}
              >
                إلغاء
              </Button>
              <Button
                type="submit"
                variant="interactive"
                disabled={saving}
                className="font-bold"
              >
                {saving
                  ? "جارٍ الحفظ..."
                  : editing
                    ? "حفظ التعديلات"
                    : "إنشاء الباقة"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>تأكيد حذف الباقة</DialogTitle>
            <DialogDescription>
              هل تريد حذف الباقة &ldquo;{deleting?.name}&rdquo;؟ لن يتمكن
              العملاء الجدد من شرائها بعد الحذف.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleting(null)}
              disabled={deletingBusy}
            >
              تراجع
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => void handleConfirmDelete()}
              disabled={deletingBusy}
              className="border-red-700/45 bg-red-600 text-white hover:bg-red-700 dark:border-red-400/40"
            >
              {deletingBusy ? "جارٍ الحذف..." : "تأكيد الحذف"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
