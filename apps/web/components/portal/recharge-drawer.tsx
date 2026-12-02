"use client";

import * as React from "react";
import {
  AlertCircle,
  CheckCircle2,
  Landmark,
  Loader2,
  Smartphone,
} from "lucide-react";
import { InlineCopyButton } from "@/components/admin/copy-field";
import {
  formatPortalInt,
  PortalApiError,
  portalRequest,
} from "@/components/portal/portal-client";
import type {
  PaymentGatewayItem,
  PortalRecharge,
} from "@/components/portal/types";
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
import { cn } from "@/lib/utils";

const AMOUNT_QUICK_CHIPS = [50, 100, 200, 500, 1000] as const;

export interface RechargeDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  gateways: PaymentGatewayItem[];
  prefillAmount: number | null;
  defaultPhone?: string | null;
  onUnauthorized: () => void;
  onSubmitted: (payload: {
    recharge: PortalRecharge;
    autoApproved: boolean;
  }) => Promise<void> | void;
}

export function RechargeDrawer({
  open,
  onOpenChange,
  gateways,
  prefillAmount,
  defaultPhone,
  onUnauthorized,
  onSubmitted,
}: RechargeDrawerProps) {
  const [selectedGatewayCode, setSelectedGatewayCode] = React.useState<string>("");
  const [amountInput, setAmountInput] = React.useState<string>("100");
  const [senderDetail, setSenderDetail] = React.useState<string>(defaultPhone ?? "");
  const [submitting, setSubmitting] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!selectedGatewayCode && gateways.length > 0) {
      setSelectedGatewayCode(gateways[0]!.gateway_code);
    }
  }, [gateways, selectedGatewayCode]);

  React.useEffect(() => {
    if (open) {
      setErrorMessage(null);
      setSuccessMessage(null);
      if (prefillAmount !== null && prefillAmount > 0) {
        setAmountInput(String(Math.ceil(prefillAmount)));
      }
    }
  }, [open, prefillAmount]);

  React.useEffect(() => {
    if (defaultPhone && !senderDetail) {
      setSenderDetail(defaultPhone);
    }
  }, [defaultPhone, senderDetail]);

  const activeGateway =
    gateways.find((g) => g.gateway_code === selectedGatewayCode) ?? gateways[0] ?? null;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!activeGateway) {
      setErrorMessage("لا توجد بوابات دفع متاحة حالياً.");
      return;
    }

    const numericAmount = Number(amountInput);
    if (!Number.isInteger(numericAmount) || numericAmount < 1) {
      setErrorMessage("أدخل مبلغاً صحيحاً بالجنيه المصري (1 ج.م على الأقل).");
      return;
    }

    const trimmedPhone = senderDetail.trim();
    if (!/^01\d{9}$/.test(trimmedPhone)) {
      setErrorMessage("أدخل رقم موبايل مصري صحيح مكوّن من 11 رقماً يبدأ بـ 01.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await portalRequest<{
        recharge: PortalRecharge;
        auto_approved?: boolean;
      }>("recharges", {
        method: "POST",
        body: {
          amount: numericAmount,
          gateway_code: activeGateway.gateway_code,
          sender_detail: trimmedPhone,
        },
        onUnauthorized,
      });

      const autoApproved = Boolean(res.auto_approved);
      setSuccessMessage(
        autoApproved
          ? `تم اعتماد شحن ${formatPortalInt(numericAmount)} ج.م وإضافته إلى محفظتك فوراً.`
          : `تم تسجيل طلب شحن بقيمة ${formatPortalInt(numericAmount)} ج.م بنجاح وهو قيد المراجعة الآن.`,
      );
      await onSubmitted({
        recharge: res.recharge,
        autoApproved,
      });
    } catch (err) {
      if (err instanceof PortalApiError) {
        const phoneErr = err.errors?.sender_detail?.[0];
        const amountErr = err.errors?.amount?.[0];
        setErrorMessage(phoneErr ?? amountErr ?? err.message);
      } else {
        setErrorMessage("تعذر إرسال طلب الشحن حالياً. حاول مرة أخرى.");
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="end"
        className="w-full max-w-full overflow-y-auto sm:max-w-lg"
      >
        <SheetHeader>
          <SheetTitle>شحن المحفظة</SheetTitle>
          <SheetDescription>
            حوّل المبلغ عبر فودافون كاش أو إنستاباي ثم أرسل رقم التحويل للمطابقة.
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="flex flex-col gap-5 pb-4" noValidate>
          <div className="flex flex-col gap-2">
            <Label>1. اختر وسيلة التحويل</Label>
            {gateways.length === 0 ? (
              <Alert>
                <AlertCircle size={20} strokeWidth={1.75} />
                <AlertTitle>لا توجد بوابات نشطة</AlertTitle>
                <AlertDescription>
                  تعذر العثور على بوابات دفع متاحة حالياً. حدّث الصفحة أو تواصل مع الدعم.
                </AlertDescription>
              </Alert>
            ) : (
              <div
                role="radiogroup"
                aria-label="بوابات الدفع المتاحة"
                className="grid gap-3"
              >
                {gateways.map((gw) => {
                  const selected = activeGateway?.gateway_code === gw.gateway_code;
                  const isVodafone = gw.code === "vodafone_cash";
                  const destinationValue =
                    gw.phone ?? gw.instapay_username ?? gw.account_identifier ?? "";

                  return (
                    <div
                      key={gw.gateway_code}
                      className={cn(
                        "rounded-md border p-3.5 transition-colors duration-150 ease-[cubic-bezier(0.16,1,0.3,1)]",
                        selected
                          ? "border-pine bg-secondary dark:border-emerald dark:bg-elevated"
                          : "border-border bg-card hover:bg-muted/60",
                      )}
                    >
                      <button
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => setSelectedGatewayCode(gw.gateway_code)}
                        className="flex w-full items-center justify-between gap-3 text-start"
                      >
                        <div className="flex items-center gap-3">
                          <span
                            aria-hidden="true"
                            className={cn(
                              "inline-flex size-10 shrink-0 items-center justify-center rounded-md border",
                              selected
                                ? "border-emerald bg-emerald text-obsidian"
                                : "border-border bg-muted text-pine dark:text-emerald",
                            )}
                          >
                            {isVodafone ? (
                              <Smartphone size={20} strokeWidth={1.75} />
                            ) : (
                              <Landmark size={20} strokeWidth={1.75} />
                            )}
                          </span>
                          <div>
                            <p className="text-sm font-bold text-foreground">
                              {gw.name}
                            </p>
                            {gw.account_holder ? (
                              <p className="text-xs text-muted-foreground">
                                باسم: {gw.account_holder}
                              </p>
                            ) : null}
                          </div>
                        </div>

                        <span
                          className={cn(
                            "inline-flex size-5 shrink-0 items-center justify-center rounded-full border",
                            selected
                              ? "border-pine bg-pine dark:border-emerald dark:bg-emerald"
                              : "border-border bg-card",
                          )}
                        >
                          {selected ? (
                            <span className="size-2 rounded-full bg-white dark:bg-obsidian" />
                          ) : null}
                        </span>
                      </button>

                      {destinationValue ? (
                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-md border border-border bg-card px-3 py-2">
                          <div className="flex flex-col">
                            <span className="text-[11px] text-muted-foreground">
                              {isVodafone ? "رقم التحويل" : "عنوان إنستاباي / الحساب"}
                            </span>
                            <span
                              dir="ltr"
                              className="font-mono text-sm font-bold text-foreground tabular-nums select-all"
                            >
                              {destinationValue}
                            </span>
                          </div>
                          <InlineCopyButton
                            value={destinationValue}
                            label="نسخ"
                          />
                        </div>
                      ) : null}

                      {gw.notes ? (
                        <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                          {gw.notes}
                        </p>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="recharge-amount">2. مبلغ الشحن (بالجنيه المصري)</Label>
            <div className="flex flex-wrap gap-2">
              {AMOUNT_QUICK_CHIPS.map((chip) => {
                const isChipActive = Number(amountInput) === chip;
                return (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setAmountInput(String(chip))}
                    className={cn(
                      "inline-flex min-h-10 items-center rounded-full border px-3.5 text-xs font-bold transition-colors duration-150",
                      isChipActive
                        ? "border-emerald bg-emerald text-obsidian"
                        : "border-border bg-card text-foreground hover:bg-muted",
                    )}
                  >
                    <span dir="ltr" className="font-mono tabular-nums">
                      {chip}
                    </span>
                    <span className="ms-1">ج.م</span>
                  </button>
                );
              })}
            </div>
            <Input
              id="recharge-amount"
              name="amount"
              type="number"
              min={1}
              step={1}
              inputMode="numeric"
              dir="ltr"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value)}
              placeholder="100"
              className="font-mono tabular-nums"
              required
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="recharge-sender-detail">
              3. رقم الموبايل المُحوّل منه (01xxxxxxxxx)
            </Label>
            <Input
              id="recharge-sender-detail"
              name="sender_detail"
              type="tel"
              inputMode="numeric"
              dir="ltr"
              value={senderDetail}
              onChange={(e) => setSenderDetail(e.target.value)}
              placeholder="01012345678"
              className="font-mono tabular-nums"
              required
            />
            <p className="text-xs text-muted-foreground">
              يُستخدم هذا الرقم لمطابقة رسالة التحويل الواردة واعتماد الرصيد تلقائياً.
            </p>
          </div>

          <div className="rounded-md border border-border bg-muted/60 p-3.5 text-xs leading-relaxed text-muted-foreground">
            <p className="mb-1 font-bold text-foreground">خطوات التحويل السريع:</p>
            <ol className="list-inside list-decimal space-y-1">
              <li>انسخ رقم المحفظة أو عنوان إنستاباي أعلاه وحوّل المبلغ المطلوب بالضبط.</li>
              <li>أدخل رقم الموبايل المصري الذي حوّلت منه (11 رقماً).</li>
              <li>أرسل الطلب ليتطابق مع إشعار التحويل ويُضاف الرصيد إلى محفظتك.</li>
            </ol>
          </div>

          {errorMessage ? (
            <Alert variant="accent" role="alert">
              <AlertCircle size={20} strokeWidth={1.75} />
              <AlertTitle>تعذر إرسال الطلب</AlertTitle>
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          ) : null}

          {successMessage ? (
            <Alert role="status" className="border-pine/30 bg-secondary dark:border-emerald/35 dark:bg-elevated">
              <CheckCircle2 size={20} strokeWidth={1.75} className="text-pine dark:text-emerald" />
              <AlertTitle>تم تسجيل طلب الشحن</AlertTitle>
              <AlertDescription>{successMessage}</AlertDescription>
            </Alert>
          ) : null}

          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              type="submit"
              variant="interactive"
              size="lg"
              disabled={submitting || gateways.length === 0}
              className="flex-1 font-bold"
            >
              {submitting ? (
                <>
                  <Loader2 size={20} strokeWidth={1.75} className="animate-spin" aria-hidden="true" />
                  <span>جاري إرسال الطلب...</span>
                </>
              ) : (
                <span>إرسال طلب الشحن</span>
              )}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => onOpenChange(false)}
            >
              إغلاق
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
