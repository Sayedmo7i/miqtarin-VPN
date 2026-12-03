"use client";

import * as React from "react";
import { createColumnHelper } from "@tanstack/react-table";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  ExternalLink,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import {
  adminFetch,
  AdminProxyError,
  formatBytes,
  formatCairoDateTime,
  formatPlatformLabel,
} from "@/components/admin/admin-client";
import { useAdminSession } from "@/components/admin/admin-shell";
import {
  AdminTable,
  type AdminTableFeatures,
} from "@/components/admin/admin-table";
import { InlineCopyButton } from "@/components/admin/copy-field";
import { AdminEmptyState } from "@/components/admin/empty-state";
import { StatusPill } from "@/components/admin/status-pill";
import type { AdminRelease, ReleasePlatform } from "@/components/admin/types";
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

const EMPTY_RELEASES: AdminRelease[] = [];
const helper = createColumnHelper<AdminTableFeatures, AdminRelease>();
const SHA256_REGEX = /^[a-f0-9]{64}$/i;

interface ReleaseFormState {
  platform: ReleasePlatform;
  version: string;
  download_url: string;
  mirror_url: string;
  sha256: string;
  file_size_bytes: string;
  release_notes: string;
  published_at: string;
  is_active: boolean;
}

const DEFAULT_FORM: ReleaseFormState = {
  platform: "android",
  version: "",
  download_url: "https://cdn.muqtaren.com/releases/",
  mirror_url: "",
  sha256: "",
  file_size_bytes: "",
  release_notes: "",
  published_at: "",
  is_active: true,
};

function isStrictHttpsUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" && parsed.hostname.length > 0;
  } catch {
    return false;
  }
}

function toFormState(release: AdminRelease): ReleaseFormState {
  const platform: ReleasePlatform =
    release.platform === "windows" || release.platform === "ios_guide"
      ? release.platform
      : "android";
  return {
    platform,
    version: release.version,
    download_url: release.download_url,
    mirror_url: release.mirror_url ?? "",
    sha256: release.sha256 ?? "",
    file_size_bytes:
      release.file_size_bytes !== null && release.file_size_bytes !== undefined
        ? String(release.file_size_bytes)
        : "",
    release_notes: release.release_notes ?? "",
    published_at: release.published_at ? release.published_at.slice(0, 10) : "",
    is_active: release.is_active,
  };
}

export default function AdminReleasesPage() {
  const { handleUnauthorized } = useAdminSession();
  const [releases, setReleases] =
    React.useState<AdminRelease[]>(EMPTY_RELEASES);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [feedback, setFeedback] = React.useState<string | null>(null);

  const [formOpen, setFormOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<AdminRelease | null>(null);
  const [form, setForm] = React.useState<ReleaseFormState>(DEFAULT_FORM);
  const [formError, setFormError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<
    Record<string, string[]>
  >({});
  const [saving, setSaving] = React.useState(false);

  const [deleting, setDeleting] = React.useState<AdminRelease | null>(null);
  const [deletingBusy, setDeletingBusy] = React.useState(false);

  const loadReleases = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminFetch<{ data: AdminRelease[] }>("releases", {
        onUnauthorized: handleUnauthorized,
      });
      setReleases(res.data ?? EMPTY_RELEASES);
    } catch (err) {
      if (err instanceof AdminProxyError && err.status === 401) return;
      setError(
        err instanceof Error ? err.message : "تعذر تحميل إصدارات التطبيق.",
      );
    } finally {
      setLoading(false);
    }
  }, [handleUnauthorized]);

  React.useEffect(() => {
    void loadReleases();
  }, [loadReleases]);

  function openCreate() {
    setEditing(null);
    setForm(DEFAULT_FORM);
    setFormError(null);
    setFieldErrors({});
    setFormOpen(true);
  }

  function openEdit(release: AdminRelease) {
    setEditing(release);
    setForm(toFormState(release));
    setFormError(null);
    setFieldErrors({});
    setFormOpen(true);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    setFormError(null);
    setFieldErrors({});

    const version = form.version.trim();
    const downloadUrl = form.download_url.trim();
    const mirrorUrl = form.mirror_url.trim();
    const sha256 = form.sha256.trim().toLowerCase();
    const isBinary =
      form.platform === "android" || form.platform === "windows";

    if (!version) {
      setFormError("رقم الإصدار مطلوب.");
      return;
    }
    if (!isStrictHttpsUrl(downloadUrl)) {
      setFormError("رابط التحميل الأساسي يجب أن يبدأ بـ https://.");
      return;
    }
    if (mirrorUrl && !isStrictHttpsUrl(mirrorUrl)) {
      setFormError("الرابط البديل (Mirror) يجب أن يبدأ بـ https://.");
      return;
    }
    if (isBinary && !SHA256_REGEX.test(sha256)) {
      setFormError(
        "بصمة SHA-256 مطلوبة لمنصتي Android و Windows (64 محرفاً سداسي عشري).",
      );
      return;
    }
    if (!isBinary && sha256 && !SHA256_REGEX.test(sha256)) {
      setFormError("بصمة SHA-256 غير صالحة (يجب أن تكون 64 محرفاً hex).");
      return;
    }

    let fileSizeBytes: number | null = null;
    if (form.file_size_bytes.trim() !== "") {
      const parsed = Number(form.file_size_bytes);
      if (!Number.isInteger(parsed) || parsed < 0) {
        setFormError("حجم الملف بالبايت يجب أن يكون عدداً صحيحاً غير سالب.");
        return;
      }
      fileSizeBytes = parsed;
    }

    const payload = {
      platform: form.platform,
      version,
      download_url: downloadUrl,
      mirror_url: mirrorUrl ? mirrorUrl : null,
      sha256: sha256 ? sha256 : null,
      file_size_bytes: fileSizeBytes,
      release_notes: form.release_notes.trim()
        ? form.release_notes.trim()
        : null,
      is_active: form.is_active,
      published_at: form.published_at.trim() ? form.published_at.trim() : null,
    };

    setSaving(true);
    try {
      if (editing) {
        await adminFetch<{ data: AdminRelease }>(`releases/${editing.id}`, {
          method: "PUT",
          body: payload,
          onUnauthorized: handleUnauthorized,
        });
        setFeedback(`تم تحديث الإصدار ${version} بنجاح.`);
      } else {
        await adminFetch<{ data: AdminRelease }>("releases", {
          method: "POST",
          body: payload,
          onUnauthorized: handleUnauthorized,
        });
        setFeedback(`تم نشر الإصدار ${version} بنجاح.`);
      }
      setFormOpen(false);
      await loadReleases();
    } catch (err) {
      if (err instanceof AdminProxyError && err.status === 401) return;
      if (err instanceof AdminProxyError) {
        setFormError(err.message);
        if (err.errors) {
          setFieldErrors(err.errors);
        }
      } else {
        setFormError("تعذر حفظ بيانات الإصدار.");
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
      await adminFetch<void>(`releases/${deleting.id}`, {
        method: "DELETE",
        onUnauthorized: handleUnauthorized,
      });
      setFeedback(
        `تم حذف إصدار ${formatPlatformLabel(deleting.platform)} (${deleting.version}).`,
      );
      setDeleting(null);
      await loadReleases();
    } catch (err) {
      if (err instanceof AdminProxyError && err.status === 401) return;
      setError(err instanceof Error ? err.message : "تعذر حذف الإصدار.");
      setDeleting(null);
    } finally {
      setDeletingBusy(false);
    }
  }

  const columns = React.useMemo(
    () =>
      helper.columns([
        helper.accessor("platform", {
          header: "المنصة",
          cell: (info) => (
            <span className="font-bold text-foreground">
              {formatPlatformLabel(info.getValue())}
            </span>
          ),
        }),
        helper.accessor("version", {
          header: "الإصدار",
          cell: (info) => (
            <span dir="ltr" className="font-mono text-xs font-bold tabular-nums">
              v{info.getValue()}
            </span>
          ),
        }),
        helper.accessor("download_url", {
          header: "الروابط",
          cell: (info) => {
            const release = info.row.original;
            return (
              <div className="flex flex-col gap-1">
                <a
                  href={release.download_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  dir="ltr"
                  className="inline-flex max-w-[240px] items-center gap-1 truncate font-mono text-xs text-pine underline-offset-2 hover:underline dark:text-emerald"
                >
                  <ExternalLink size={13} strokeWidth={1.75} aria-hidden="true" />
                  <span className="truncate">{release.download_url}</span>
                </a>
                {release.mirror_url ? (
                  <span
                    dir="ltr"
                    className="max-w-[240px] truncate font-mono text-[11px] text-muted-foreground"
                  >
                    Mirror: {release.mirror_url}
                  </span>
                ) : null}
              </div>
            );
          },
        }),
        helper.accessor("sha256", {
          header: "SHA-256",
          cell: (info) => {
            const hash = info.getValue();
            if (!hash) {
              return <span className="text-xs text-muted-foreground">—</span>;
            }
            return (
              <div className="flex items-center gap-2">
                <span
                  dir="ltr"
                  className="font-mono text-xs text-muted-foreground [unicode-bidi:isolate]"
                >
                  {hash.slice(0, 12)}…{hash.slice(-6)}
                </span>
                <InlineCopyButton value={hash} label="نسخ SHA-256" />
              </div>
            );
          },
        }),
        helper.accessor("file_size_bytes", {
          header: "الحجم",
          cell: (info) => (
            <span dir="ltr" className="font-mono text-xs tabular-nums">
              {formatBytes(info.getValue())}
            </span>
          ),
        }),
        helper.accessor("is_active", {
          header: "الحالة",
          cell: (info) => (
            <div className="flex flex-col gap-1">
              {info.getValue() ? (
                <StatusPill tone="success" label="نشط" />
              ) : (
                <StatusPill tone="neutral" label="متوقف" />
              )}
              <span
                dir="ltr"
                className="font-mono text-[11px] text-muted-foreground tabular-nums"
              >
                {formatCairoDateTime(info.row.original.published_at)}
              </span>
            </div>
          ),
        }),
        helper.display({
          id: "actions",
          header: "إجراءات",
          cell: (info) => {
            const release = info.row.original;
            return (
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => openEdit(release)}
                >
                  <Pencil size={15} strokeWidth={1.75} aria-hidden="true" />
                  <span>تعديل</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setDeleting(release)}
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

  const isBinaryPlatform =
    form.platform === "android" || form.platform === "windows";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            إصدارات التطبيق
          </h1>
          <p className="text-sm text-muted-foreground">
            إدارة إصدارات Android و Windows ودليل iOS مع روابط HTTPS وبصمات
            SHA-256.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => void loadReleases()}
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
            <span>إصدار جديد</span>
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
          <AlertTitle>تعذر تحميل الإصدارات</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}

      <AdminTable
        data={releases}
        columns={columns}
        loading={loading}
        caption="جدول إصدارات التطبيق"
        emptyState={
          <AdminEmptyState
            icon={Download}
            title="لا توجد إصدارات مسجلة"
            description="أضف أول إصدار لتظهر روابطه وبصمته في مركز التنزيل العام."
            action={
              <Button
                type="button"
                variant="interactive"
                onClick={openCreate}
                className="font-bold"
              >
                <Plus size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>إضافة إصدار</span>
              </Button>
            }
          />
        }
      />

      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[90dvh] max-w-2xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editing
                ? `تعديل إصدار ${formatPlatformLabel(editing.platform)} v${editing.version}`
                : "نشر إصدار جديد"}
            </DialogTitle>
            <DialogDescription>
              يجب أن تبدأ جميع روابط التنزيل بـ HTTPS مع التحقق من بصمة SHA-256
              للثنائيات.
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
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="rel-platform">المنصة</Label>
                <select
                  id="rel-platform"
                  value={form.platform}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      platform: e.target.value as ReleasePlatform,
                    }))
                  }
                  disabled={saving}
                  className="min-h-11 rounded-md border border-input bg-card px-3 text-sm text-foreground"
                >
                  <option value="android">Android</option>
                  <option value="windows">Windows</option>
                  <option value="ios_guide">دليل iOS</option>
                </select>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="rel-version">رقم الإصدار</Label>
                <Input
                  id="rel-version"
                  dir="ltr"
                  value={form.version}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, version: e.target.value }))
                  }
                  placeholder="1.5.0"
                  disabled={saving}
                />
                {fieldErrors.version?.[0] ? (
                  <p className="text-xs text-red-700 dark:text-red-300">
                    {fieldErrors.version[0]}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <Label htmlFor="rel-download-url">
                  رابط التحميل الأساسي (HTTPS)
                </Label>
                <Input
                  id="rel-download-url"
                  dir="ltr"
                  value={form.download_url}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      download_url: e.target.value,
                    }))
                  }
                  placeholder="https://cdn.muqtaren.com/releases/muqtaren-1.5.0.apk"
                  disabled={saving}
                />
                {fieldErrors.download_url?.[0] ? (
                  <p className="text-xs text-red-700 dark:text-red-300">
                    {fieldErrors.download_url[0]}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <Label htmlFor="rel-mirror-url">
                  الرابط البديل (HTTPS اختياري)
                </Label>
                <Input
                  id="rel-mirror-url"
                  dir="ltr"
                  value={form.mirror_url}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, mirror_url: e.target.value }))
                  }
                  placeholder="https://github.com/..."
                  disabled={saving}
                />
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <Label htmlFor="rel-sha256">
                  بصمة SHA-256 (64 حرفاً hex)
                  {isBinaryPlatform ? " — مطلوبة" : " — اختيارية لدليل iOS"}
                </Label>
                <Input
                  id="rel-sha256"
                  dir="ltr"
                  value={form.sha256}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, sha256: e.target.value }))
                  }
                  placeholder="64 hex characters..."
                  className="font-mono text-xs"
                  disabled={saving}
                />
                {fieldErrors.sha256?.[0] ? (
                  <p className="text-xs text-red-700 dark:text-red-300">
                    {fieldErrors.sha256[0]}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="rel-size">حجم الملف (Bytes اختياري)</Label>
                <Input
                  id="rel-size"
                  type="number"
                  min={0}
                  dir="ltr"
                  value={form.file_size_bytes}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      file_size_bytes: e.target.value,
                    }))
                  }
                  placeholder="52428800"
                  disabled={saving}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="rel-published">تاريخ النشر (اختياري)</Label>
                <Input
                  id="rel-published"
                  type="date"
                  dir="ltr"
                  value={form.published_at}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      published_at: e.target.value,
                    }))
                  }
                  disabled={saving}
                />
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <Label htmlFor="rel-notes">ملاحظات الإصدار (اختياري)</Label>
                <textarea
                  id="rel-notes"
                  rows={3}
                  value={form.release_notes}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      release_notes: e.target.value,
                    }))
                  }
                  disabled={saving}
                  className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"
                  placeholder="تحسينات الاستقرار والاتصال."
                />
              </div>
            </div>

            <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, is_active: e.target.checked }))
                }
                disabled={saving}
                className="size-4 accent-pine"
              />
              <span>الإصدار نشط وظاهر في صفحة التنزيلات</span>
            </label>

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
                    : "نشر الإصدار"}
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
            <DialogTitle>تأكيد حذف الإصدار</DialogTitle>
            <DialogDescription>
              هل تريد حذف إصدار{" "}
              {deleting ? formatPlatformLabel(deleting.platform) : ""} (
              {deleting?.version})؟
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
