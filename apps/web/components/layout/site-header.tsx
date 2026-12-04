"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  Download,
  Home,
  LogIn,
  Menu,
  Package as PackageIcon,
  ShieldCheck,
} from "lucide-react";
import { BrandLogo } from "@/components/brand/brand-logo";
import { ThemeToggle } from "@/components/brand/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/packages", label: "الباقات", icon: PackageIcon },
  { href: "/download", label: "التحميل", icon: Download },
  { href: "/guides", label: "الأدلة", icon: BookOpen },
] as const;

const MOBILE_LINKS = [{ href: "/", label: "الرئيسية", icon: Home }, ...NAV_LINKS] as const;

function isActivePath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <header className="sticky inset-bs-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
      <div aria-hidden className="h-[3px] bg-linear-to-r from-pine via-emerald to-gold" />
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-8">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            aria-label="الصفحة الرئيسية — مُقْتَرِن VPN"
            className="inline-flex min-h-11 items-center rounded-md"
          >
            <BrandLogo />
          </Link>

          <nav aria-label="التنقل الرئيسي" className="hidden items-center gap-1 md:flex">
            {NAV_LINKS.map((item) => {
              const isActive = isActivePath(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-md px-3.5 text-sm font-bold transition-colors duration-150",
                    isActive
                      ? "bg-emerald/10 text-pine dark:text-emerald"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />

          <div className="hidden items-center gap-2 sm:flex">
            <Button asChild variant="outline">
              <Link href="/login">
                <LogIn size={24} strokeWidth={1.75} />
                <span>دخول</span>
              </Link>
            </Button>
            <Button asChild variant="interactive" className="font-bold shadow-lg shadow-emerald/25">
              <Link href="/portal">
                <ShieldCheck size={24} strokeWidth={1.75} />
                <span>بوابة العميل</span>
              </Link>
            </Button>
          </div>

          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button
                variant="outline"
                size="icon"
                aria-label="فتح قائمة التنقل"
                className="md:hidden"
              >
                <Menu size={24} strokeWidth={1.75} />
              </Button>
            </SheetTrigger>
            <SheetContent side="end">
              <SheetHeader>
                <BrandLogo />
                <SheetTitle className="sr-only">القائمة الرئيسية</SheetTitle>
              </SheetHeader>
              <nav aria-label="قائمة الجوال" className="flex flex-col gap-1">
                {MOBILE_LINKS.map((item) => {
                  const Icon = item.icon;
                  const isActive = isActivePath(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "inline-flex min-h-12 items-center gap-3 rounded-md px-3 text-base font-bold",
                        isActive
                          ? "bg-emerald/10 text-pine dark:text-emerald"
                          : "text-foreground hover:bg-muted",
                      )}
                    >
                      <Icon size={24} strokeWidth={1.75} className="text-pine dark:text-emerald" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
                <div className="mt-3 flex flex-col gap-2 border-t border-border pt-4">
                  <Button asChild variant="outline" size="lg" className="w-full">
                    <Link href="/login" onClick={() => setMobileOpen(false)}>
                      <LogIn size={24} strokeWidth={1.75} />
                      <span>تسجيل الدخول</span>
                    </Link>
                  </Button>
                  <Button asChild variant="interactive" size="lg" className="w-full font-bold">
                    <Link href="/portal" onClick={() => setMobileOpen(false)}>
                      <ShieldCheck size={24} strokeWidth={1.75} />
                      <span>بوابة العميل</span>
                    </Link>
                  </Button>
                </div>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
