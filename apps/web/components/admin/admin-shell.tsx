"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Command,
  Download,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Package,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { ThemeToggle } from "@/components/brand/theme-toggle";
import type { AdminUserSummary } from "@/components/admin/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  keywords: string;
  icon: LucideIcon;
}

const ADMIN_NAV_ITEMS: readonly NavItem[] = [
  {
    href: "/",
    label: "لوحة التحكم",
    keywords: "dashboard kpi overview الرئيسية",
    icon: LayoutDashboard,
  },
  {
    href: "/recharges",
    label: "طلبات الشحن",
    keywords: "recharges wallet vodafone instapay شحن محفظة",
    icon: Wallet,
  },
  {
    href: "/sms-logs",
    label: "سجل SMS",
    keywords: "sms webhook bridge logs رسائل",
    icon: MessageSquareText,
  },
  {
    href: "/packages",
    label: "الباقات",
    keywords: "packages vless reality plans باقات",
    icon: Package,
  },
  {
    href: "/releases",
    label: "إصدارات التطبيق",
    keywords: "releases android windows ios apk اصدارات",
    icon: Download,
  },
  {
    href: "/accounts",
    label: "حسابات العملاء",
    keywords: "accounts users customers حسابات عملاء",
    icon: Users,
  },
  {
    href: "/panel-sync",
    label: "مزامنة Marzban",
    keywords: "panel sync marzban errors مزامنة",
    icon: RefreshCw,
  },
];

interface AdminSessionContextValue {
  user: AdminUserSummary | null;
  handleUnauthorized: () => void;
}

const AdminSessionContext = React.createContext<AdminSessionContextValue>({
  user: null,
  handleUnauthorized: () => {},
});

export function useAdminSession() {
  return React.useContext(AdminSessionContext);
}

function normalizeAdminPath(pathname: string | null): string {
  if (!pathname) return "/";
  if (pathname === "/admin") return "/";
  if (pathname.startsWith("/admin/")) {
    return pathname.slice("/admin".length) || "/";
  }
  return pathname;
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const normalizedPath = normalizeAdminPath(pathname);
  const isLoginRoute = normalizedPath === "/login";

  const [sessionState, setSessionState] = React.useState<
    "checking" | "authenticated" | "unauthenticated"
  >(isLoginRoute ? "authenticated" : "checking");
  const [user, setUser] = React.useState<AdminUserSummary | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);
  const [commandOpen, setCommandOpen] = React.useState(false);
  const [commandQuery, setCommandQuery] = React.useState("");
  const [loggingOut, setLoggingOut] = React.useState(false);

  const handleUnauthorized = React.useCallback(() => {
    setUser(null);
    setSessionState("unauthenticated");
    router.replace("/login");
  }, [router]);

  React.useEffect(() => {
    if (isLoginRoute) {
      setSessionState("authenticated");
      return;
    }

    let cancelled = false;
    setSessionState("checking");

    fetch("/api/admin-session", {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
    })
      .then(async (res) => {
        if (!res.ok) {
          throw new Error("unauthenticated");
        }
        const data = (await res.json()) as {
          authenticated?: boolean;
          user?: AdminUserSummary | null;
        };
        if (cancelled) return;
        if (!data.authenticated || !data.user || data.user.is_admin !== true) {
          handleUnauthorized();
          return;
        }
        setUser(data.user);
        setSessionState("authenticated");
      })
      .catch(() => {
        if (!cancelled) {
          handleUnauthorized();
        }
      });

    return () => {
      cancelled = true;
    };
  }, [isLoginRoute, handleUnauthorized]);

  React.useEffect(() => {
    if (isLoginRoute) return;
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isLoginRoute]);

  async function handleLogout() {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await fetch("/api/admin-session/logout", {
        method: "POST",
        credentials: "same-origin",
      });
    } finally {
      setLoggingOut(false);
      setUser(null);
      router.replace("/login");
      router.refresh();
    }
  }

  if (isLoginRoute) {
    return <>{children}</>;
  }

  const filteredNavItems = ADMIN_NAV_ITEMS.filter((item) => {
    const q = commandQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.label.toLowerCase().includes(q) ||
      item.keywords.toLowerCase().includes(q) ||
      item.href.toLowerCase().includes(q)
    );
  });

  const navList = (
    <nav aria-label="التنقل الإداري" className="flex flex-col gap-1">
      {ADMIN_NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active =
          item.href === "/"
            ? normalizedPath === "/"
            : normalizedPath === item.href ||
              normalizedPath.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setMobileNavOpen(false)}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-h-11 items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-pine text-white dark:bg-elevated dark:text-emerald dark:border dark:border-emerald/30"
                : "text-foreground hover:bg-muted dark:hover:bg-elevated/70",
            )}
          >
            <Icon size={20} strokeWidth={1.75} aria-hidden="true" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <AdminSessionContext.Provider value={{ user, handleUnauthorized }}>
      <div className="flex min-h-dvh flex-col overflow-x-clip bg-background text-foreground">
        <header className="sticky top-0 z-30 border-b border-border bg-card">
          <div className="mx-auto flex w-full max-w-[1536px] items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="icon"
                className="lg:hidden"
                aria-label="فتح قائمة الإدارة"
                onClick={() => setMobileNavOpen(true)}
              >
                <Menu size={22} strokeWidth={1.75} />
              </Button>
              <Link
                href="/"
                className="inline-flex items-center gap-2.5 rounded-md focus-visible:outline-2"
              >
                <BrandLogo />
              </Link>
              <Badge variant="secondary" className="hidden sm:inline-flex">
                <ShieldCheck size={14} strokeWidth={1.75} aria-hidden="true" />
                <span>الإدارة</span>
              </Badge>
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setCommandQuery("");
                  setCommandOpen(true);
                }}
                className="hidden sm:inline-flex text-muted-foreground"
                aria-label="انتقال سريع (Ctrl+K)"
              >
                <Command size={16} strokeWidth={1.75} aria-hidden="true" />
                <span>انتقال سريع</span>
                <kbd
                  dir="ltr"
                  className="rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[11px]"
                >
                  ⌘K
                </kbd>
              </Button>

              <ThemeToggle />

              {user ? (
                <span
                  dir="ltr"
                  className="hidden md:inline-flex items-center rounded-md border border-border bg-muted px-2.5 py-1.5 font-mono text-xs text-foreground [unicode-bidi:isolate]"
                >
                  {user.username}
                </span>
              ) : null}

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleLogout}
                disabled={loggingOut}
              >
                <LogOut size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>{loggingOut ? "جارٍ الخروج..." : "خروج"}</span>
              </Button>
            </div>
          </div>
        </header>

        <div className="mx-auto flex w-full min-w-0 max-w-[1536px] flex-1 gap-6 px-4 py-6 sm:px-6">
          <aside className="hidden w-60 shrink-0 flex-col gap-4 lg:flex">
            <div className="rounded-lg border border-border bg-card p-3">
              {navList}
            </div>
            <div className="rounded-lg border border-border bg-card p-3 text-xs text-muted-foreground">
              <p className="font-medium text-foreground">نطاق الإدارة المعزول</p>
              <p dir="ltr" className="mt-1 font-mono [unicode-bidi:isolate]">
                admin.vpn.muqtaren.com
              </p>
            </div>
          </aside>

          <main className="w-full min-w-0 flex-1 overflow-x-hidden">
            {sessionState === "checking" ? (
              <div className="flex flex-col gap-6">
                <Skeleton className="h-10 w-64" />
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <Skeleton className="h-28" />
                  <Skeleton className="h-28" />
                  <Skeleton className="h-28" />
                  <Skeleton className="h-28" />
                </div>
                <Skeleton className="h-64 w-full" />
              </div>
            ) : sessionState === "authenticated" ? (
              children
            ) : null}
          </main>
        </div>

        <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
          <SheetContent side="start" className="w-72">
            <SheetHeader>
              <SheetTitle>لوحة إدارة مُقْتَرِن</SheetTitle>
              <SheetDescription>التنقل بين وحدات التشغيل</SheetDescription>
            </SheetHeader>
            <div className="mt-4">{navList}</div>
          </SheetContent>
        </Sheet>

        <Dialog open={commandOpen} onOpenChange={setCommandOpen}>
          <DialogContent className="max-w-md p-4">
            <DialogHeader>
              <DialogTitle>الانتقال السريع</DialogTitle>
              <DialogDescription>
                ابحث للانتقال الفوري إلى أي شاشة إدارية.
              </DialogDescription>
            </DialogHeader>
            <div className="relative">
              <Search
                size={18}
                strokeWidth={1.75}
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 start-3 my-auto text-muted-foreground"
              />
              <Input
                value={commandQuery}
                onChange={(e) => setCommandQuery(e.target.value)}
                placeholder="ابحث عن الشحن، الباقات، الحسابات..."
                className="ps-10"
                autoFocus
              />
            </div>
            <div className="flex max-h-64 flex-col gap-1 overflow-auto">
              {filteredNavItems.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.href}
                    type="button"
                    onClick={() => {
                      setCommandOpen(false);
                      router.push(item.href);
                    }}
                    className="flex min-h-11 items-center justify-between gap-3 rounded-md px-3 py-2 text-start text-sm font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
                      <span>{item.label}</span>
                    </span>
                    <span dir="ltr" className="font-mono text-xs text-muted-foreground">
                      {item.href}
                    </span>
                  </button>
                );
              })}
              {filteredNavItems.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted-foreground">
                  لا توجد نتائج مطابقة.
                </p>
              ) : null}
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </AdminSessionContext.Provider>
  );
}
