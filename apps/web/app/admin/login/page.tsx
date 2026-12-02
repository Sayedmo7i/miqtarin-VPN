import { Lock } from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { ThemeToggle } from "@/components/brand/theme-toggle";
import { TactileButton } from "@/components/motion";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminLoginPlaceholderPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
          <BrandLogo />
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 items-center px-4 py-12">
        <Card className="w-full">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>دخول لوحة الإدارة</CardTitle>
              <Lock
                size={24}
                strokeWidth={1.75}
                className="text-pine dark:text-emerald"
              />
            </div>
            <CardDescription>
              تسجيل الدخول الآمن عبر BFF إلى{" "}
              <span dir="ltr" className="font-mono">
                /api/admin-session/login
              </span>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form
              action="/api/admin-session/login"
              method="post"
              className="flex flex-col gap-4"
            >
              <div className="flex flex-col gap-2">
                <Label htmlFor="admin-username">اسم المستخدم</Label>
                <Input
                  id="admin-username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  dir="ltr"
                  placeholder="admin"
                  required
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="admin-password">كلمة المرور</Label>
                <Input
                  id="admin-password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  dir="ltr"
                  required
                />
              </div>
              <TactileButton type="submit" variant="interactive" className="w-full">
                <span>دخول المشرف</span>
              </TactileButton>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
