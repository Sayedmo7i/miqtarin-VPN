"use client";

import * as React from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  QrCode,
  Smartphone,
} from "lucide-react";
import { maskVlessUri } from "@/components/portal/portal-client";
import type { PortalExportProfile } from "@/components/portal/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export interface ExportProfileCardProps {
  hasActiveEntitlement: boolean;
  exportProfile: PortalExportProfile | null;
  loading: boolean;
  errorMessage: string | null;
}

const SUPPORTED_CLIENT_APPS = [
  { name: "v2raytun", platform: "iOS / macOS" },
  { name: "Streisand", platform: "iOS" },
  { name: "NetMod", platform: "Windows / Android" },
  { name: "v2rayNG", platform: "Android" },
] as const;

export function ExportProfileCard({
  hasActiveEntitlement,
  exportProfile,
  loading,
  errorMessage,
}: ExportProfileCardProps) {
  const [revealed, setRevealed] = React.useState(false);
  const [copied, setCopied] = React.useState(false);
  const [qrOpen, setQrOpen] = React.useState(false);
  const [qrDataUrl, setQrDataUrl] = React.useState<string | null>(null);
  const [qrError, setQrError] = React.useState<string | null>(null);
  const copyTimerRef = React.useRef<number | null>(null);

  const uri = exportProfile?.export_profile ?? "";

  React.useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  React.useEffect(() => {
    let active = true;
    if (!uri) {
      setQrDataUrl(null);
      return;
    }

    QRCode.toDataURL(uri, {
      color: { dark: "#0F4C3A", light: "#FFFFFF" },
      margin: 2,
      width: 280,
    })
      .then((dataUrl) => {
        if (active) {
          setQrDataUrl(dataUrl);
          setQrError(null);
        }
      })
      .catch(() => {
        if (active) {
          setQrError("تعذر توليد رمز QR حالياً.");
        }
      });

    return () => {
      active = false;
    };
  }, [uri]);

  async function handleCopy() {
    if (!uri) return;
    try {
      await navigator.clipboard.writeText(uri);
      setCopied(true);
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-secondary text-pine dark:text-emerald"
          >
            <KeyRound size={20} strokeWidth={1.75} />
          </span>
          <div>
            <CardTitle>ملف التصدير (Export Profile)</CardTitle>
            <p className="text-xs text-muted-foreground">
              رابط VLESS الجاهز للاستيراد على iOS والتطبيقات الداعمة
            </p>
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {!hasActiveEntitlement || (!loading && !uri && errorMessage) ? (
          <div className="flex flex-col gap-2 rounded-md border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
            <p className="font-bold text-foreground">
              يتوفر رابط Export Profile بمجرد تفعيل باقة
            </p>
            <p>
              {errorMessage ??
                "اشترِ أي باقة من المتجر ليتم إنشاء رابط VLESS ورمز QR الخاص بحسابك فوراً."}
            </p>
          </div>
        ) : loading && !uri ? (
          <div className="h-24 animate-pulse rounded-md border border-border bg-muted/60" />
        ) : (
          <>
            <div className="flex flex-col gap-2 rounded-md border border-border bg-muted/50 p-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-muted-foreground">
                  رابط الاتصال (VLESS URI)
                </span>
                <button
                  type="button"
                  aria-pressed={revealed}
                  onClick={() => setRevealed((prev) => !prev)}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-md border border-border bg-card px-2.5 text-xs font-medium text-pine transition-colors hover:bg-muted dark:text-emerald"
                >
                  {revealed ? (
                    <>
                      <EyeOff size={16} strokeWidth={1.75} aria-hidden="true" />
                      <span>إخفاء الرابط</span>
                    </>
                  ) : (
                    <>
                      <Eye size={16} strokeWidth={1.75} aria-hidden="true" />
                      <span>إظهار الرابط</span>
                    </>
                  )}
                </button>
              </div>

              <div
                dir="ltr"
                data-testid="vless-uri-display"
                className="overflow-x-auto rounded-md border border-border bg-card px-3 py-2.5 font-mono text-xs text-foreground select-all [unicode-bidi:isolate]"
              >
                {revealed ? uri : maskVlessUri(uri)}
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Button
                type="button"
                variant="interactive"
                size="default"
                onClick={handleCopy}
                className="font-bold"
              >
                {copied ? (
                  <Check size={18} strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <Copy size={18} strokeWidth={1.75} aria-hidden="true" />
                )}
                <span>{copied ? "تم النسخ" : "نسخ رابط VLESS"}</span>
              </Button>

              <Button
                type="button"
                variant="outline"
                size="default"
                onClick={() => setQrOpen(true)}
                disabled={!qrDataUrl}
              >
                <QrCode size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>عرض رمز QR</span>
              </Button>

              <span className="sr-only" aria-live="polite">
                {copied ? "تم نسخ رابط VLESS إلى الحافظة" : ""}
              </span>
            </div>

            <div className="flex flex-col gap-2 rounded-md border border-border bg-card p-3.5">
              <p className="flex items-center gap-2 text-xs font-bold text-foreground">
                <Smartphone size={16} strokeWidth={1.75} className="text-pine dark:text-emerald" aria-hidden="true" />
                <span>نصائح الاستيراد السريع:</span>
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {SUPPORTED_CLIENT_APPS.map((app) => (
                  <div
                    key={app.name}
                    className="flex items-center justify-between rounded-md border border-border bg-muted/40 px-3 py-2 text-xs"
                  >
                    <span dir="ltr" className="font-mono font-semibold text-foreground">
                      {app.name}
                    </span>
                    <span dir="ltr" className="font-mono text-[11px] text-muted-foreground">
                      {app.platform}
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">
                افتح التطبيق واختر استيراد من الحافظة أو مسح QR. للمزيد راجع{" "}
                <Link href="/guides" className="font-medium text-pine underline-offset-4 hover:underline dark:text-emerald">
                  أدلة التشغيل
                </Link>{" "}
                أو{" "}
                <Link href="/download" className="font-medium text-pine underline-offset-4 hover:underline dark:text-emerald">
                  مركز التحميل
                </Link>
                .
              </p>
            </div>
          </>
        )}

        <Dialog open={qrOpen} onOpenChange={setQrOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>رمز QR لملف التصدير</DialogTitle>
              <DialogDescription>
                امسح الرمز عبر v2raytun أو Streisand أو v2rayNG لإضافة الاتصال مباشرة.
              </DialogDescription>
            </DialogHeader>

            <div className="flex flex-col items-center gap-4 py-2">
              {qrDataUrl ? (
                <div className="inline-flex items-center justify-center rounded-xl bg-white p-4">
                  <img
                    src={qrDataUrl}
                    width={240}
                    height={240}
                    alt="رمز QR لملف VLESS"
                    className="block size-60"
                  />
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  {qrError ?? "جاري تجهيز رمز QR..."}
                </p>
              )}

              <Button
                type="button"
                variant="outline"
                onClick={handleCopy}
                className="w-full"
              >
                {copied ? (
                  <Check size={18} strokeWidth={1.75} aria-hidden="true" />
                ) : (
                  <Copy size={18} strokeWidth={1.75} aria-hidden="true" />
                )}
                <span>{copied ? "تم النسخ" : "نسخ رابط VLESS"}</span>
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  );
}
