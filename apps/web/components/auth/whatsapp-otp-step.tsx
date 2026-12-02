"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  Mail,
  MessageCircle,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import {
  EgyptPhoneInput,
  normalizeEgyptPhoneToE164,
} from "@/components/auth/egypt-phone-input";
import { OtpCodeInput } from "@/components/auth/otp-code-input";
import { BreathOrb, TactileButton } from "@/components/motion";
import { useReducedMotionFlag } from "@/components/motion/use-reduced-motion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import type { CustomerAccountUser } from "@/lib/customer-auth-bff";

export interface WhatsAppOtpStepProps {
  user: CustomerAccountUser;
  nextPath: string;
  onUserUpdated?: (user: CustomerAccountUser) => void;
}

const RESEND_COOLDOWN_SECONDS = 60;

function extractFirstError(
  payload: Record<string, unknown> | null,
  field: string,
): string | undefined {
  const errors = payload?.errors;
  if (typeof errors !== "object" || errors === null) return undefined;
  const list = (errors as Record<string, unknown>)[field];
  if (Array.isArray(list) && typeof list[0] === "string") {
    return list[0];
  }
  return undefined;
}

export function WhatsAppOtpStep({
  user,
  nextPath,
  onUserUpdated,
}: WhatsAppOtpStepProps) {
  const router = useRouter();
  const prefersReduced = useReducedMotionFlag();

  const [phoneInput, setPhoneInput] = React.useState(user.phone_local ?? "");
  const [normalizedE164, setNormalizedE164] = React.useState<string | null>(
    user.phone ?? null,
  );
  const [otpSent, setOtpSent] = React.useState(false);
  const [otpCode, setOtpCode] = React.useState("");
  const [cooldown, setCooldown] = React.useState(0);
  const [phonePending, setPhonePending] = React.useState(false);
  const [verifyPending, setVerifyPending] = React.useState(false);
  const [phoneError, setPhoneError] = React.useState<string | undefined>();
  const [otpError, setOtpError] = React.useState<string | undefined>();
  const [phoneVerifiedUser, setPhoneVerifiedUser] =
    React.useState<CustomerAccountUser | null>(
      user.phone_verified_at ? user : null,
    );

  const [emailInput, setEmailInput] = React.useState(user.email ?? "");
  const [emailPending, setEmailPending] = React.useState(false);
  const [emailError, setEmailError] = React.useState<string | undefined>();
  const [emailSaved, setEmailSaved] = React.useState<string | null>(
    user.email ?? null,
  );

  const [globalError, setGlobalError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const handleRequestOtp = async (event?: React.FormEvent) => {
    event?.preventDefault();
    setPhoneError(undefined);
    setOtpError(undefined);
    setGlobalError(null);

    const e164 = normalizeEgyptPhoneToE164(phoneInput);
    if (!e164) {
      setPhoneError("أدخل رقم موبايل مصري صحيح يبدأ بـ 010 أو 011 أو 012 أو 015.");
      return;
    }

    setPhonePending(true);
    try {
      const res = await fetch("/api/session/phone/request-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: e164 }),
      });

      const payload = (await res.json().catch(() => null)) as Record<
        string,
        unknown
      > | null;

      if (!res.ok) {
        const fieldErr = extractFirstError(payload, "phone");
        const msg =
          fieldErr ??
          (typeof payload?.message === "string"
            ? payload.message
            : "تعذر إرسال رمز التحقق عبر واتساب.");
        setPhoneError(msg);
        return;
      }

      setNormalizedE164(e164);
      setOtpSent(true);
      setCooldown(RESEND_COOLDOWN_SECONDS);
    } catch {
      setGlobalError("تعذر الاتصال بالخادم لإرسال رمز الواتساب.");
    } finally {
      setPhonePending(false);
    }
  };

  const handleVerifyOtp = async (event: React.FormEvent) => {
    event.preventDefault();
    setOtpError(undefined);
    setGlobalError(null);

    const targetPhone = normalizedE164 ?? normalizeEgyptPhoneToE164(phoneInput);
    if (!targetPhone) {
      setPhoneError("أدخل رقم موبايل مصري صحيح أولاً.");
      return;
    }

    if (!/^\d{6}$/.test(otpCode)) {
      setOtpError("أدخل رمز التحقق المكوّن من 6 أرقام.");
      return;
    }

    setVerifyPending(true);
    try {
      const res = await fetch("/api/session/phone/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: targetPhone, code: otpCode }),
      });

      const payload = (await res.json().catch(() => null)) as Record<
        string,
        unknown
      > | null;

      if (!res.ok) {
        const codeErr =
          extractFirstError(payload, "code") ??
          extractFirstError(payload, "phone");
        setOtpError(
          codeErr ??
            (typeof payload?.message === "string"
              ? payload.message
              : "رمز التحقق غير صحيح أو منتهي الصلاحية."),
        );
        return;
      }

      const updatedUser = payload?.user as CustomerAccountUser | undefined;
      if (updatedUser) {
        setPhoneVerifiedUser(updatedUser);
        onUserUpdated?.(updatedUser);
      }
      setOtpSent(false);
    } catch {
      setGlobalError("تعذر تأكيد الرمز حالياً. حاول مرة أخرى.");
    } finally {
      setVerifyPending(false);
    }
  };

  const handleSaveEmail = async (event: React.FormEvent) => {
    event.preventDefault();
    setEmailError(undefined);
    setGlobalError(null);

    const trimmed = emailInput.trim();
    if (!trimmed || !trimmed.includes("@")) {
      setEmailError("أدخل بريداً إلكترونياً صحيحاً.");
      return;
    }

    setEmailPending(true);
    try {
      const res = await fetch("/api/session/email", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });

      const payload = (await res.json().catch(() => null)) as Record<
        string,
        unknown
      > | null;

      if (!res.ok) {
        const fieldErr = extractFirstError(payload, "email");
        setEmailError(
          fieldErr ??
            (typeof payload?.message === "string"
              ? payload.message
              : "تعذر حفظ البريد الإلكتروني."),
        );
        return;
      }

      const updatedUser = payload?.user as CustomerAccountUser | undefined;
      setEmailSaved(updatedUser?.email ?? trimmed);
      if (updatedUser) {
        onUserUpdated?.(updatedUser);
      }
    } catch {
      setGlobalError("تعذر الاتصال بالخادم لحفظ البريد الإلكتروني.");
    } finally {
      setEmailPending(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-col gap-1">
          <h2 className="text-xl font-bold text-foreground">
            تأكيد رقم الواتساب والبريد
          </h2>
          <p className="text-sm text-muted-foreground">
            أهلاً{" "}
            <span dir="ltr" className="font-mono font-medium text-foreground">
              {user.username}
            </span>
            . اربط رقمك على واتساب لاستلام إشعارات التفعيل واسترداد الحساب.
          </p>
        </div>
        <Badge variant="default">حساب نشط</Badge>
      </div>

      {globalError && (
        <Alert variant="accent">
          <ShieldAlert size={24} strokeWidth={1.75} />
          <AlertTitle>تنبيه</AlertTitle>
          <AlertDescription>{globalError}</AlertDescription>
        </Alert>
      )}

      {/* WhatsApp OTP Verification */}
      {phoneVerifiedUser ? (
        <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-muted p-4">
          <div className="flex items-center gap-3">
            <CheckCircle2
              size={24}
              strokeWidth={1.75}
              className="shrink-0 text-pine dark:text-emerald"
            />
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-bold text-foreground">
                تم توثيق رقم الواتساب
              </span>
              <span
                dir="ltr"
                className="font-mono text-xs tabular-nums text-muted-foreground"
              >
                {phoneVerifiedUser.phone_local ?? phoneVerifiedUser.phone}
              </span>
            </div>
          </div>
          <Badge variant="default">موثّق</Badge>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <form onSubmit={handleRequestOtp} className="flex flex-col gap-3">
            <EgyptPhoneInput
              value={phoneInput}
              onChange={setPhoneInput}
              disabled={phonePending || verifyPending}
              error={phoneError}
            />
            <Button
              type="submit"
              variant={otpSent ? "outline" : "interactive"}
              disabled={phonePending || (otpSent && cooldown > 0)}
              className="w-full"
            >
              <MessageCircle size={24} strokeWidth={1.75} />
              <span>
                {phonePending
                  ? "جاري إرسال الرمز..."
                  : otpSent
                    ? cooldown > 0
                      ? `إعادة الإرسال متاحة بعد ${cooldown} ثانية`
                      : "إعادة إرسال رمز التحقق"
                    : "إرسال رمز التحقق عبر واتساب"}
              </span>
            </Button>
          </form>

          {otpSent && (
            <form
              onSubmit={handleVerifyOtp}
              className="flex flex-col gap-4 rounded-md border border-border bg-muted/60 p-4"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="relative inline-flex size-4 shrink-0 items-center justify-center">
                    <BreathOrb pulse={!prefersReduced} tone="emerald" />
                  </span>
                  <span aria-live="polite" className="font-medium text-foreground">
                    تم إرسال رمز من 6 أرقام عبر واتساب إلى{" "}
                    <span dir="ltr" className="font-mono tabular-nums">
                      {normalizedE164}
                    </span>
                  </span>
                </div>
                {cooldown > 0 ? (
                  <span
                    dir="ltr"
                    className="font-mono text-xs tabular-nums text-muted-foreground"
                  >
                    {cooldown}s
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleRequestOtp()}
                    disabled={phonePending}
                    className="inline-flex min-h-8 items-center gap-1 text-xs font-medium text-pine hover:underline dark:text-emerald"
                  >
                    <RefreshCw size={14} strokeWidth={1.75} />
                    <span>إعادة الإرسال</span>
                  </button>
                )}
              </div>

              <OtpCodeInput
                value={otpCode}
                onChange={setOtpCode}
                disabled={verifyPending}
                error={otpError}
              />

              <TactileButton
                type="submit"
                variant="interactive"
                wrapperClassName="w-full"
                className="w-full"
                disabled={verifyPending || otpCode.length < 6}
              >
                <span>
                  {verifyPending ? "جاري التحقق..." : "تأكيد رمز الواتساب"}
                </span>
              </TactileButton>
            </form>
          )}
        </div>
      )}

      <Separator />

      {/* Email Binding Step */}
      {emailSaved ? (
        <div className="flex items-center justify-between gap-3 rounded-md border border-border bg-muted p-4">
          <div className="flex items-center gap-3">
            <Mail
              size={24}
              strokeWidth={1.75}
              className="shrink-0 text-pine dark:text-emerald"
            />
            <div className="flex flex-col gap-0.5">
              <span className="text-sm font-bold text-foreground">
                تم ربط البريد الإلكتروني
              </span>
              <span dir="ltr" className="font-mono text-xs text-muted-foreground">
                {emailSaved}
              </span>
            </div>
          </div>
          <Badge variant="secondary">محفوظ</Badge>
        </div>
      ) : (
        <form onSubmit={handleSaveEmail} className="flex flex-col gap-3">
          <div className="flex flex-col gap-2">
            <Label htmlFor="bind-email">
              البريد الإلكتروني (اختياري لاستعادة الحساب)
            </Label>
            <Input
              id="bind-email"
              name="email"
              type="email"
              dir="ltr"
              autoComplete="email"
              placeholder="name@example.com"
              disabled={emailPending}
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              aria-invalid={emailError ? true : undefined}
              className="font-mono [unicode-bidi:isolate]"
            />
            {emailError && (
              <p
                role="alert"
                className="text-xs font-medium text-pine dark:text-gold"
              >
                {emailError}
              </p>
            )}
          </div>
          <Button
            type="submit"
            variant="outline"
            disabled={emailPending}
            className="w-full"
          >
            <Mail size={24} strokeWidth={1.75} />
            <span>
              {emailPending ? "جاري الحفظ..." : "حفظ البريد الإلكتروني"}
            </span>
          </Button>
        </form>
      )}

      <Separator />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          variant={phoneVerifiedUser ? "interactive" : "default"}
          className="w-full"
          onClick={() => {
            router.push(nextPath);
            router.refresh();
          }}
        >
          <span>
            {phoneVerifiedUser
              ? "المتابعة إلى بوابة العميل"
              : "تخطي والمتابعة إلى بوابة العميل"}
          </span>
          <ArrowLeft size={24} strokeWidth={1.75} className="rtl:rotate-0 ltr:rotate-180" />
        </Button>
        <Link
          href={nextPath}
          className="sr-only"
        >
          الانتقال المباشر
        </Link>
      </div>
    </div>
  );
}
