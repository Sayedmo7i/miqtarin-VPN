import * as React from "react";
import Link from "next/link";
import { ArrowLeft, ChevronLeft, Clock, ShieldCheck } from "lucide-react";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ReadingProgress } from "@/components/guides/reading-progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

export interface TocSection {
  id: string;
  label: string;
}

export function GuideArticleShell({
  title,
  shortTitle,
  description,
  readTimeMinutes,
  badges,
  toc,
  children,
}: {
  title: string;
  shortTitle: string;
  description: string;
  readTimeMinutes: number;
  badges: readonly string[];
  toc: readonly TocSection[];
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <ReadingProgress label={`تقدّم قراءة ${shortTitle}`} />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-8 sm:py-10">
        {/* Accessible RTL Breadcrumb */}
        <nav
          aria-label="مسار التنقل"
          className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground"
        >
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded px-1.5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-emerald"
          >
            الرئيسية
          </Link>
          <ChevronLeft
            size={16}
            strokeWidth={1.75}
            aria-hidden="true"
            className="text-muted-foreground ltr:rotate-180"
          />
          <Link
            href="/guides"
            className="inline-flex min-h-11 items-center rounded px-1.5 hover:text-foreground focus-visible:outline-2 focus-visible:outline-emerald"
          >
            الأدلة
          </Link>
          <ChevronLeft
            size={16}
            strokeWidth={1.75}
            aria-hidden="true"
            className="text-muted-foreground ltr:rotate-180"
          />
          <span className="font-semibold text-foreground">{shortTitle}</span>
        </nav>

        {/* Article Header */}
        <header className="mb-8 rounded-lg border border-border bg-card p-6 sm:p-8">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            {badges.map((tag) => (
              <Badge key={tag} variant="outline">
                <span dir="ltr">{tag}</span>
              </Badge>
            ))}
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Clock size={14} strokeWidth={1.75} aria-hidden="true" />
              <span>مدة القراءة: {readTimeMinutes} دقائق</span>
            </span>
          </div>

          <h1 className="text-2xl font-bold leading-snug text-foreground sm:text-3xl">
            {title}
          </h1>
          <p className="mt-3 max-w-3xl text-base leading-[1.7] text-muted-foreground">
            {description}
          </p>
        </header>

        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_280px] lg:items-start">
          {/* Main Read-mode Body (1.7 line-height) */}
          <article className="flex flex-col gap-6 leading-[1.7] text-foreground">
            {children}
          </article>

          {/* Sticky Table of Contents & Quick Action Sidebar */}
          <aside className="flex flex-col gap-4 lg:sticky lg:inset-block-start-24">
            {toc.length > 0 ? (
              <Card>
                <CardContent className="flex flex-col gap-3 p-5">
                  <h2 className="text-sm font-bold text-foreground">
                    محتويات الدليل
                  </h2>
                  <Separator />
                  <nav aria-label="فهرس الدليل">
                    <ul className="flex flex-col gap-1">
                      {toc.map((section) => (
                        <li key={section.id}>
                          <a
                            href={`#${section.id}`}
                            className="flex min-h-11 items-center rounded-md px-2.5 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-emerald"
                          >
                            {section.label}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </nav>
                </CardContent>
              </Card>
            ) : null}

            <Card className="border-pine/20 bg-secondary dark:border-emerald/25 dark:bg-surface">
              <CardContent className="flex flex-col gap-3 p-5">
                <div className="flex items-center gap-2 text-pine dark:text-emerald">
                  <ShieldCheck size={20} strokeWidth={1.75} aria-hidden="true" />
                  <span className="text-sm font-bold">جاهز للتنفيذ؟</span>
                </div>
                <p className="text-xs leading-[1.7] text-muted-foreground">
                  اشحن رصيدك أو استخرج رابط{" "}
                  <span dir="ltr" className="font-mono font-semibold">
                    Export Profile
                  </span>{" "}
                  مباشرة من بوابة العميل.
                </p>
                <div className="flex flex-col gap-2">
                  <Button asChild variant="interactive" className="w-full">
                    <Link href="/portal">
                      <span>افتح بوابة العميل</span>
                      <ArrowLeft
                        size={18}
                        strokeWidth={1.75}
                        aria-hidden="true"
                        className="ltr:rotate-180"
                      />
                    </Link>
                  </Button>
                  <Button asChild variant="outline" className="w-full">
                    <Link href="/download">مركز التحميل الرسمي</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </aside>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
