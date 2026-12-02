"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, Lock, ShieldCheck } from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { ThemeToggle } from "@/components/brand/theme-toggle";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;

    const trimmedUser = username.trim();
    if (!trimmedUser || !password) {
      setErrorMessage("اسم المستخدم وكلمة المرور مطلوبان.");
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    try {
      const response = await fetch("/api/admin-session/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        credentials: "same-origin",
        body: JSON.stringify({
          username: trimmedUser,
          password,
        }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        authenticated?: boolean;
        message?: string;
        errors?: Record<string, string[]>;
      };

      if (!response.ok || !data.authenticated) {
        const fieldError = data.errors?.username?.[0] ?? data.errors?.password?.[0];
        setErrorMessage(
          fieldError ||
            data.message ||
            "بيانات الدخول غير صحيحة أو لا تملك صلاحية الإدارة.",
        );
        setSubmitting(false);
        return;
      }

      router.replace("/");
      router.refresh();
    } catch {
      setErrorMessage("تعذر الاتصال بخادم المصادقة. حاول مرة أخرى.");
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <BrandLogo />
            <Badge variant="secondary">
              <ShieldCheck size={14} strokeWidth={1.75} aria-hidden="true" />
              <span>الإدارة</span>
            </Badge>
          </div>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-12">
        <Card className="w-full">
          <CardHeader>
            <div className="flex items-center justify-between gap-3">
              <CardTitle>دخول لوحة الإدارة</CardTitle>
              <Lock
                size={22}
                strokeWidth={1.75}
                aria-hidden="true"
                className="text-pine dark:text-emerald"
              />
            </div>
            <CardDescription>
              جلسة تشغيل معزولة على{" "}
              <span dir="ltr" className="font-mono [unicode-bidi:isolate]">
                admin.vpn.muqtaren.com
              </span>
            </CardDescription>
          </CardHeader>
          <CardContent>
            {errorMessage ? (
              <Alert role="alert" className="mb-4 border-red-700/30 bg-red-500/10 text-red-900 dark:border-red-400/30 dark:bg-red-500/15 dark:text-red-200">
                <AlertCircle size={20} strokeWidth={1.75} aria-hidden="true" />
                <AlertTitle>تعذر تسجيل الدخول</AlertTitle>
                <AlertDescription>{errorMessage}</AlertDescription>
              </Alert>
            ) : null}

            <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
              <div className="flex flex-col gap-2">
                <Label htmlFor="admin-username">اسم المستخدم</Label>
                <Input
                  id="admin-username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  dir="ltr"
                  placeholder="admin"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={submitting}
                  required
                />
              </div>

              <div className="flex flex-col gap-2">
                <Label htmlFor="admin-password">كلمة المرور</Label>
                <div className="relative">
                  <Input
                    id="admin-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    dir="ltr"
                    className="pe-11"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={submitting}
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
                    aria-pressed={showPassword}
                    className="absolute inset-y-0 end-0 inline-flex w-11 items-center justify-center rounded-e-md text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff size={18} strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <Eye size={18} strokeWidth={1.75} aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                variant="interactive"
                size="lg"
                disabled={submitting}
                className="mt-1 w-full font-bold"
              >
                {submitting ? "جارٍ التحقق..." : "دخول المشرف"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
