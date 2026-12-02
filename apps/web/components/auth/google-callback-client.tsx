"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, LogIn, ShieldAlert } from "lucide-react";
import { OAUTH_NEXT_STORAGE_KEY } from "@/components/auth/auth-experience";
import { BreathOrb } from "@/components/motion";
import { useReducedMotionFlag } from "@/components/motion/use-reduced-motion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from "@/components/ui/card";
import { sanitizeSafeRedirect } from "@/lib/safe-redirect";

export interface GoogleCallbackClientProps {
  code?: string;
  state?: string;
  oauthError?: string;
  queryNext?: string;
}

export function GoogleCallbackClient({
  code,
  state,
  oauthError,
  queryNext,
}: GoogleCallbackClientProps) {
  const router = useRouter();
  const prefersReduced = useReducedMotionFlag();
  const startedRef = React.useRef(false);

  const [status, setStatus] = React.useState<"loading" | "success" | "error">(
    oauthError || !code ? "error" : "loading",
  );
  const [errorMessage, setErrorMessage] = React.useState<string>(() => {
    if (oauthError) {
      return "تم إلغاء تسجيل الدخول عبر Google أو تعذر تفويضه.";
    }
    if (!code) {
      return "رابط العودة من Google غير مكتمل (رمز التفويض مفقود).";
    }
    return "";
  });
  const [targetPath, setTargetPath] = React.useState<string>(() =>
    sanitizeSafeRedirect(queryNext),
  );

  React.useEffect(() => {
    if (startedRef.current) return;
    if (oauthError || !code) return;
    startedRef.current = true;

    let storedNext: string | null = null;
    try {
      storedNext = window.sessionStorage.getItem(OAUTH_NEXT_STORAGE_KEY);
      window.sessionStorage.removeItem(OAUTH_NEXT_STORAGE_KEY);
    } catch {
      storedNext = null;
    }

    const safeNext = sanitizeSafeRedirect(queryNext ?? storedNext);
    setTargetPath(safeNext);

    const exchangeCode = async () => {
      try {
        const redirectUri = `${window.location.origin}/auth/google/callback`;
        const res = await fetch("/api/session/google/callback", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            code,
            state: state ?? "",
            redirect_uri: redirectUri,
          }),
        });

        const payload = (await res.json().catch(() => null)) as Record<
          string,
          unknown
        > | null;

        if (!res.ok) {
          setStatus("error");
          setErrorMessage(
            typeof payload?.message === "string"
              ? payload.message
              : "تعذر إتمام المصادقة عبر Google.",
          );
          return;
        }

        setStatus("success");
        router.replace(safeNext);
        router.refresh();
      } catch {
        setStatus("error");
        setErrorMessage("تعذر الاتصال بخادم المصادقة لإتمام الدخول عبر Google.");
      }
    };

    void exchangeCode();
  }, [code, oauthError, queryNext, router, state]);

  return (
    <Card className="w-full">
      <CardHeader>
        <h1 className="text-2xl font-bold leading-tight tracking-normal text-foreground">
          {status === "loading"
            ? "جاري تأكيد الدخول عبر Google"
            : status === "success"
              ? "تم تسجيل الدخول بنجاح"
              : "تعذر تسجيل الدخول عبر Google"}
        </h1>
        <CardDescription>
          {status === "loading"
            ? "يتم الآن إنشاء جلسة آمنة ومشفّرة لحسابك دون تخزين أي مفاتيح في المتصفح."
            : status === "success"
              ? "جاري توجيهك إلى بوابة العميل..."
              : "يمكنك المحاولة مرة أخرى أو تسجيل الدخول باسم المستخدم وكلمة المرور."}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {status === "loading" && (
          <div className="flex items-center gap-3 rounded-md border border-border bg-muted p-4">
            <span className="relative inline-flex size-5 shrink-0 items-center justify-center">
              <BreathOrb pulse={!prefersReduced} tone="emerald" />
            </span>
            <span aria-live="polite" className="text-sm font-medium text-foreground">
              جاري التحقق من حساب Google وتجهيز جلستك...
            </span>
          </div>
        )}

        {status === "success" && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-3 rounded-md border border-border bg-muted p-4">
              <CheckCircle2
                size={24}
                strokeWidth={1.75}
                className="shrink-0 text-pine dark:text-emerald"
              />
              <span aria-live="polite" className="text-sm font-medium text-foreground">
                تم تفعيل جلستك بنجاح.
              </span>
            </div>
            <Button asChild variant="interactive" size="lg" className="w-full">
              <Link href={targetPath}>الانتقال إلى بوابة العميل</Link>
            </Button>
          </div>
        )}

        {status === "error" && (
          <div className="flex flex-col gap-4">
            <Alert variant="accent">
              <ShieldAlert size={24} strokeWidth={1.75} />
              <AlertTitle>فشل التفويض</AlertTitle>
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
            <Button asChild variant="interactive" size="lg" className="w-full">
              <Link href="/login">
                <LogIn size={24} strokeWidth={1.75} />
                <span>العودة إلى تسجيل الدخول</span>
              </Link>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
