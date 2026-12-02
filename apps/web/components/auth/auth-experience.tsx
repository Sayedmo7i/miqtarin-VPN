"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowLeft,
  LogIn,
  LogOut,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
} from "lucide-react";
import { PasswordField } from "@/components/auth/password-field";
import { WhatsAppOtpStep } from "@/components/auth/whatsapp-otp-step";
import { TactileButton } from "@/components/motion";
import { MQ_DURATION_FAST, MQ_EASE } from "@/components/motion/constants";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import type { CustomerAccountUser } from "@/lib/customer-auth-bff";
import { cn } from "@/lib/utils";

export const OAUTH_NEXT_STORAGE_KEY = "mq_oauth_next";

export interface AuthExperienceProps {
  initialMode: "login" | "register";
  nextPath: string;
  initialUser: CustomerAccountUser | null;
  initialStep?: string;
}

function GoogleMark() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      aria-hidden="true"
      className="size-5 shrink-0"
    >
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

function extractFieldError(
  payload: Record<string, unknown> | null,
  field: string,
): string | undefined {
  const errors = payload?.errors;
  if (typeof errors !== "object" || errors === null) return undefined;
  const values = (errors as Record<string, unknown>)[field];
  if (Array.isArray(values) && typeof values[0] === "string") {
    return values[0];
  }
  return undefined;
}

export function AuthExperience({
  initialMode,
  nextPath,
  initialUser,
  initialStep,
}: AuthExperienceProps) {
  const router = useRouter();
  const prefersReduced = useReducedMotion();
  const tabId = React.useId();

  const [mode, setMode] = React.useState<"login" | "register">(initialMode);
  const [sessionUser, setSessionUser] =
    React.useState<CustomerAccountUser | null>(initialUser);
  const [inVerificationStep, setInVerificationStep] = React.useState<boolean>(
    Boolean(initialUser && (initialStep === "verify" || initialMode === "register")),
  );

  // Login form state
  const [loginUsername, setLoginUsername] = React.useState("");
  const [loginPassword, setLoginPassword] = React.useState("");
  const [loginPending, setLoginPending] = React.useState(false);

  // Register form state
  const [regUsername, setRegUsername] = React.useState("");
  const [regPassword, setRegPassword] = React.useState("");
  const [regConfirm, setRegConfirm] = React.useState("");
  const [regPending, setRegPending] = React.useState(false);

  // Google OAuth & logout state
  const [googlePending, setGooglePending] = React.useState(false);
  const [logoutPending, setLogoutPending] = React.useState(false);

  // Feedback state
  const [formError, setFormError] = React.useState<string | null>(null);
  const [usernameError, setUsernameError] = React.useState<string | undefined>();
  const [passwordError, setPasswordError] = React.useState<string | undefined>();
  const [confirmError, setConfirmError] = React.useState<string | undefined>();

  const switchMode = (nextMode: "login" | "register") => {
    setMode(nextMode);
    setFormError(null);
    setUsernameError(undefined);
    setPasswordError(undefined);
    setConfirmError(undefined);
  };

  const handleGoogleStart = async () => {
    setFormError(null);
    setGooglePending(true);
    try {
      try {
        window.sessionStorage.setItem(OAUTH_NEXT_STORAGE_KEY, nextPath);
      } catch {
        // Ignore storage restrictions
      }

      const res = await fetch("/api/session/google/redirect", {
        method: "GET",
      });
      const payload = (await res.json().catch(() => null)) as Record<
        string,
        unknown
      > | null;

      if (!res.ok || typeof payload?.url !== "string") {
        setFormError(
          typeof payload?.message === "string"
            ? payload.message
            : "تعذر بدء تسجيل الدخول عبر Google.",
        );
        setGooglePending(false);
        return;
      }

      window.location.assign(payload.url);
    } catch {
      setFormError("تعذر الاتصال بخادم المصادقة لبدء Google OAuth.");
      setGooglePending(false);
    }
  };

  const handleLoginSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    setUsernameError(undefined);
    setPasswordError(undefined);

    const trimmedUsername = loginUsername.trim();
    if (!trimmedUsername) {
      setUsernameError("أدخل اسم المستخدم.");
      return;
    }
    if (!loginPassword) {
      setPasswordError("أدخل كلمة المرور.");
      return;
    }

    setLoginPending(true);
    try {
      const res = await fetch("/api/session/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: trimmedUsername,
          password: loginPassword,
        }),
      });

      const payload = (await res.json().catch(() => null)) as Record<
        string,
        unknown
      > | null;

      if (!res.ok) {
        const userErr = extractFieldError(payload, "username");
        const passErr = extractFieldError(payload, "password");
        setUsernameError(userErr);
        setPasswordError(passErr);
        setFormError(
          userErr ??
            passErr ??
            (typeof payload?.message === "string"
              ? payload.message
              : "اسم المستخدم أو كلمة المرور غير صحيحة."),
        );
        return;
      }

      const user = payload?.user as CustomerAccountUser | undefined;
      if (user) {
        setSessionUser(user);
      }
      router.push(nextPath);
      router.refresh();
    } catch {
      setFormError("تعذر الاتصال بالخادم. حاول مرة أخرى.");
    } finally {
      setLoginPending(false);
    }
  };

  const handleRegisterSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError(null);
    setUsernameError(undefined);
    setPasswordError(undefined);
    setConfirmError(undefined);

    const trimmedUsername = regUsername.trim();
    if (trimmedUsername.length < 3) {
      setUsernameError("اسم المستخدم يجب أن يكون 3 أحرف على الأقل.");
      return;
    }
    if (regPassword.length < 8) {
      setPasswordError("كلمة المرور يجب أن تكون 8 أحرف على الأقل.");
      return;
    }
    if (regPassword !== regConfirm) {
      setConfirmError("كلمتا المرور غير متطابقتين.");
      return;
    }

    setRegPending(true);
    try {
      const res = await fetch("/api/session/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: trimmedUsername,
          password: regPassword,
          password_confirmation: regConfirm,
        }),
      });

      const payload = (await res.json().catch(() => null)) as Record<
        string,
        unknown
      > | null;

      if (!res.ok) {
        const userErr = extractFieldError(payload, "username");
        const passErr = extractFieldError(payload, "password");
        setUsernameError(userErr);
        setPasswordError(passErr);
        setFormError(
          userErr ??
            passErr ??
            (typeof payload?.message === "string"
              ? payload.message
              : "تعذر إنشاء الحساب. راجع البيانات المدخلة."),
        );
        return;
      }

      const user = payload?.user as CustomerAccountUser | undefined;
      if (user) {
        setSessionUser(user);
        setInVerificationStep(true);
      } else {
        router.push(nextPath);
        router.refresh();
      }
    } catch {
      setFormError("تعذر الاتصال بالخادم لإتمام التسجيل.");
    } finally {
      setRegPending(false);
    }
  };

  const handleLogout = async () => {
    setLogoutPending(true);
    setFormError(null);
    try {
      await fetch("/api/session/logout", { method: "POST" });
      setSessionUser(null);
      setInVerificationStep(false);
      router.refresh();
    } catch {
      setFormError("تعذر تسجيل الخروج حالياً.");
    } finally {
      setLogoutPending(false);
    }
  };

  const isRegister = mode === "register";

  return (
    <Card className="w-full">
      {inVerificationStep && sessionUser ? (
        <CardContent className="pt-0">
          <WhatsAppOtpStep
            user={sessionUser}
            nextPath={nextPath}
            onUserUpdated={setSessionUser}
          />
        </CardContent>
      ) : (
        <>
          <CardHeader className="gap-4">
            <div className="flex flex-col gap-1.5">
              <h1 className="text-2xl font-bold leading-tight tracking-normal text-foreground">
                {isRegister ? "إنشاء حساب مُقْتَرِن" : "تسجيل الدخول إلى مُقْتَرِن"}
              </h1>
              <CardDescription>
                {isRegister
                  ? "أنشئ حسابك ثم فعّل رقم الواتساب لحماية محفظتك واشتراكاتك."
                  : "سجّل الدخول لإدارة باقاتك ومحفظتك بالجنيه المصري وتصدير ملفات الاتصال."}
              </CardDescription>
            </div>

            <div
              role="tablist"
              aria-label="وضع المصادقة"
              className="grid grid-cols-2 gap-1 rounded-md border border-border bg-muted p-1"
            >
              {(
                [
                  { id: "login", label: "تسجيل الدخول", icon: LogIn },
                  { id: "register", label: "حساب جديد", icon: UserPlus },
                ] as const
              ).map((tab, idx, arr) => {
                const active = mode === tab.id;
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    id={`${tabId}-${tab.id}`}
                    aria-selected={active}
                    aria-controls={`${tabId}-panel`}
                    tabIndex={active ? 0 : -1}
                    onClick={() => switchMode(tab.id)}
                    onKeyDown={(e) => {
                      const isRtl =
                        typeof document !== "undefined" &&
                        document.documentElement.getAttribute("dir") === "rtl";
                      let targetIdx: number | null = null;
                      if (e.key === "ArrowRight") {
                        targetIdx = isRtl
                          ? (idx - 1 + arr.length) % arr.length
                          : (idx + 1) % arr.length;
                      } else if (e.key === "ArrowLeft") {
                        targetIdx = isRtl
                          ? (idx + 1) % arr.length
                          : (idx - 1 + arr.length) % arr.length;
                      } else if (e.key === "Home") {
                        targetIdx = 0;
                      } else if (e.key === "End") {
                        targetIdx = arr.length - 1;
                      }
                      if (targetIdx !== null) {
                        e.preventDefault();
                        const nextTab = arr[targetIdx];
                        if (nextTab) {
                          switchMode(nextTab.id);
                          document
                            .getElementById(`${tabId}-${nextTab.id}`)
                            ?.focus();
                        }
                      }
                    }}
                    className={cn(
                      "relative inline-flex min-h-11 items-center justify-center gap-2 rounded-sm px-3 py-2 text-sm font-medium transition-colors duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald",
                      active
                        ? "text-primary-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId={prefersReduced ? undefined : `${tabId}-pill`}
                        transition={{ duration: MQ_DURATION_FAST, ease: MQ_EASE }}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-sm bg-primary"
                      />
                    )}
                    <span className="relative inline-flex items-center gap-2">
                      <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
                      <span>{tab.label}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </CardHeader>

          <CardContent
            id={`${tabId}-panel`}
            role="tabpanel"
            aria-labelledby={`${tabId}-${mode}`}
            className="flex flex-col gap-5"
          >
            {sessionUser && (
              <div className="flex flex-col gap-3 rounded-md border border-border bg-muted p-4">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck
                    size={24}
                    strokeWidth={1.75}
                    className="shrink-0 text-pine dark:text-emerald"
                  />
                  <p className="text-sm font-medium text-foreground">
                    أنت مسجّل الدخول حالياً باسم{" "}
                    <span dir="ltr" className="font-mono font-bold">
                      {sessionUser.username}
                    </span>
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button asChild variant="interactive" size="default">
                    <Link href={nextPath}>
                      <span>المتابعة إلى البوابة</span>
                      <ArrowLeft
                        size={20}
                        strokeWidth={1.75}
                        className="rtl:rotate-0 ltr:rotate-180"
                      />
                    </Link>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="default"
                    onClick={() => setInVerificationStep(true)}
                  >
                    <span>توثيق الواتساب والبريد</span>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="default"
                    disabled={logoutPending}
                    onClick={handleLogout}
                  >
                    <LogOut size={20} strokeWidth={1.75} />
                    <span>{logoutPending ? "جاري الخروج..." : "تسجيل الخروج"}</span>
                  </Button>
                </div>
              </div>
            )}

            {formError && (
              <Alert variant="accent">
                <ShieldAlert size={24} strokeWidth={1.75} />
                <AlertTitle>تعذر إتمام الطلب</AlertTitle>
                <AlertDescription>{formError}</AlertDescription>
              </Alert>
            )}

            <Button
              type="button"
              variant="outline"
              size="lg"
              className="w-full"
              disabled={googlePending || loginPending || regPending}
              onClick={handleGoogleStart}
            >
              <GoogleMark />
              <span>
                {googlePending
                  ? "جاري التحويل إلى Google..."
                  : "المتابعة باستخدام Google"}
              </span>
            </Button>

            <div className="flex items-center gap-3">
              <Separator className="flex-1" />
              <span className="text-xs text-muted-foreground">
                {isRegister ? "أو أنشئ حساباً باسم مستخدم" : "أو باستخدام اسم المستخدم"}
              </span>
              <Separator className="flex-1" />
            </div>

            {!isRegister ? (
              <form onSubmit={handleLoginSubmit} className="flex flex-col gap-4" noValidate>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="login-username">اسم المستخدم</Label>
                  <Input
                    id="login-username"
                    name="username"
                    type="text"
                    dir="ltr"
                    autoComplete="username"
                    placeholder="ahmed_cairo"
                    required
                    disabled={loginPending || googlePending}
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    aria-invalid={usernameError ? true : undefined}
                    className="font-mono [unicode-bidi:isolate]"
                  />
                  {usernameError && (
                    <p
                      role="alert"
                      className="text-xs font-medium text-pine dark:text-gold"
                    >
                      {usernameError}
                    </p>
                  )}
                </div>

                <PasswordField
                  id="login-password"
                  name="password"
                  label="كلمة المرور"
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={setLoginPassword}
                  disabled={loginPending || googlePending}
                  error={passwordError}
                />

                <TactileButton
                  type="submit"
                  variant="interactive"
                  size="lg"
                  wrapperClassName="w-full"
                  className="w-full"
                  disabled={loginPending || googlePending}
                >
                  <LogIn size={24} strokeWidth={1.75} />
                  <span>{loginPending ? "جاري تسجيل الدخول..." : "تسجيل الدخول"}</span>
                </TactileButton>

                <p className="text-center text-sm text-muted-foreground">
                  ليس لديك حساب؟{" "}
                  <Link
                    href={
                      nextPath !== "/portal"
                        ? `/register?next=${encodeURIComponent(nextPath)}`
                        : "/register"
                    }
                    className="font-medium text-pine underline-offset-4 hover:underline dark:text-emerald"
                  >
                    أنشئ حساباً جديداً
                  </Link>
                </p>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="flex flex-col gap-4" noValidate>
                <div className="flex flex-col gap-2">
                  <Label htmlFor="register-username">اسم المستخدم</Label>
                  <Input
                    id="register-username"
                    name="username"
                    type="text"
                    dir="ltr"
                    autoComplete="username"
                    placeholder="cairo_vpn_user"
                    required
                    disabled={regPending || googlePending}
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    aria-invalid={usernameError ? true : undefined}
                    className="font-mono [unicode-bidi:isolate]"
                  />
                  <p className="text-xs text-muted-foreground">
                    أحرف إنجليزية وأرقام و <span dir="ltr" className="font-mono">_</span> أو{" "}
                    <span dir="ltr" className="font-mono">-</span> فقط (3–32 حرفاً).
                  </p>
                  {usernameError && (
                    <p
                      role="alert"
                      className="text-xs font-medium text-pine dark:text-gold"
                    >
                      {usernameError}
                    </p>
                  )}
                </div>

                <PasswordField
                  id="register-password"
                  name="password"
                  label="كلمة المرور"
                  autoComplete="new-password"
                  value={regPassword}
                  onChange={setRegPassword}
                  disabled={regPending || googlePending}
                  error={passwordError}
                  showStrengthMeter
                />

                <PasswordField
                  id="register-password-confirmation"
                  name="password_confirmation"
                  label="تأكيد كلمة المرور"
                  autoComplete="new-password"
                  value={regConfirm}
                  onChange={setRegConfirm}
                  disabled={regPending || googlePending}
                  error={confirmError}
                />

                <TactileButton
                  type="submit"
                  variant="interactive"
                  size="lg"
                  wrapperClassName="w-full"
                  className="w-full"
                  disabled={regPending || googlePending}
                >
                  <UserPlus size={24} strokeWidth={1.75} />
                  <span>
                    {regPending ? "جاري إنشاء الحساب..." : "إنشاء الحساب والمتابعة"}
                  </span>
                </TactileButton>

                <p className="text-center text-sm text-muted-foreground">
                  لديك حساب بالفعل؟{" "}
                  <Link
                    href={
                      nextPath !== "/portal"
                        ? `/login?next=${encodeURIComponent(nextPath)}`
                        : "/login"
                    }
                    className="font-medium text-pine underline-offset-4 hover:underline dark:text-emerald"
                  >
                    سجّل الدخول
                  </Link>
                </p>
              </form>
            )}
          </CardContent>
        </>
      )}
    </Card>
  );
}
