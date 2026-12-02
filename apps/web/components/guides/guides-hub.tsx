"use client";

import * as React from "react";
import Link from "next/link";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  HelpCircle,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import {
  DEVICE_FILTER_OPTIONS,
  GUIDES_CATALOG,
  type DeviceTag,
} from "@/components/guides/guides-data";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export function filterGuidesByDevice(device: "all" | DeviceTag) {
  if (device === "all") return GUIDES_CATALOG;
  return GUIDES_CATALOG.filter((guide) => guide.devices.includes(device));
}

export function GuidesHub() {
  const [selectedDevice, setSelectedDevice] = React.useState<"all" | DeviceTag>(
    "all",
  );
  const visibleGuides = React.useMemo(
    () => filterGuidesByDevice(selectedDevice),
    [selectedDevice],
  );

  return (
    <div className="flex flex-col gap-8">
      {/* Interactive "جهازك إيه؟" selector */}
      <section
        aria-labelledby="device-filter-heading"
        className="rounded-lg border border-border bg-card p-6 sm:p-8"
      >
        <div className="flex flex-col gap-2">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-pine/20 bg-secondary px-3 py-1 text-xs font-bold text-pine dark:border-emerald/25 dark:bg-elevated dark:text-emerald">
            <BookOpen size={16} strokeWidth={1.75} aria-hidden="true" />
            <span>قاعدة معرفة مُقْتَرِن VPN</span>
          </div>
          <h1 className="text-2xl font-bold leading-snug text-foreground sm:text-3xl">
            الأدلة العملية خطوة بخطوة
          </h1>
          <p className="max-w-2xl text-base leading-[1.7] text-muted-foreground">
            شروحات واضحة باللهجة المصرية المفهومة للشحن بالجنيه عبر فودافون كاش
            وإنستاباي، تشغيل التطبيق على أندرويد وويندوز، استيراد{" "}
            <span dir="ltr" className="font-mono font-semibold">
              Export Profile
            </span>{" "}
            على الآيفون وNetMod، والتحقق من الملفات.
          </p>
        </div>

        <div className="mt-6 border-t border-border pt-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Smartphone
                size={20}
                strokeWidth={1.75}
                aria-hidden="true"
                className="text-pine dark:text-emerald"
              />
              <h2
                id="device-filter-heading"
                className="text-base font-bold text-foreground"
              >
                جهازك إيه؟
              </h2>
            </div>
            <span className="text-xs text-muted-foreground">
              اختر نظام التشغيل لفرز الأدلة المناسبة لك ({visibleGuides.length}{" "}
              أدلة)
            </span>
          </div>

          <div
            role="group"
            aria-label="جهازك إيه؟"
            className="mt-3 flex flex-wrap gap-2"
          >
            {DEVICE_FILTER_OPTIONS.map((option) => {
              const active = selectedDevice === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedDevice(option.id)}
                  className={cn(
                    "inline-flex min-h-11 items-center gap-2 rounded-md border px-4 py-2 text-sm font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald",
                    active
                      ? "border-emerald bg-emerald text-obsidian"
                      : "border-border bg-background text-foreground hover:bg-muted",
                  )}
                >
                  <span dir={option.id === "all" ? "rtl" : "ltr"}>
                    {option.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Guides Grid */}
      <section aria-label="قائمة الأدلة">
        <div className="grid gap-5 md:grid-cols-2">
          {visibleGuides.map((guide) => (
            <Card
              key={guide.slug}
              className="flex flex-col justify-between transition-colors hover:border-pine/35 dark:hover:border-emerald/40"
            >
              <CardHeader className="gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {guide.devices.map((device) => (
                      <Badge key={device} variant="outline">
                        <span dir="ltr">{device}</span>
                      </Badge>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock size={14} strokeWidth={1.75} aria-hidden="true" />
                    <span>{guide.readTimeMinutes} دقائق</span>
                  </span>
                </div>
                <CardTitle className="text-lg leading-snug">
                  <Link
                    href={guide.href}
                    className="hover:text-pine dark:hover:text-emerald focus-visible:outline-2 focus-visible:outline-emerald"
                  >
                    {guide.title}
                  </Link>
                </CardTitle>
              </CardHeader>

              <CardContent className="flex flex-1 flex-col justify-between gap-4 pt-0">
                <div className="flex flex-col gap-3">
                  <p className="text-sm leading-[1.7] text-muted-foreground">
                    {guide.description}
                  </p>
                  <ul className="flex flex-col gap-1.5 text-xs text-foreground/90">
                    {guide.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2
                          size={15}
                          strokeWidth={1.75}
                          aria-hidden="true"
                          className="mt-0.5 shrink-0 text-pine dark:text-emerald"
                        />
                        <span className="leading-[1.6]">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Button
                  asChild
                  variant="outline"
                  className="w-full justify-between"
                >
                  <Link href={guide.href}>
                    <span>اقرأ الدليل</span>
                    <ArrowLeft
                      size={18}
                      strokeWidth={1.75}
                      aria-hidden="true"
                      className="ltr:rotate-180"
                    />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Tailark-style Trust & Support Callout */}
      <section
        aria-label="الدعم السريع والثقة"
        className="rounded-lg border border-pine/20 bg-secondary p-6 dark:border-emerald/25 dark:bg-surface sm:p-8"
      >
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex max-w-2xl flex-col gap-2">
            <div className="flex items-center gap-2 text-pine dark:text-emerald">
              <ShieldCheck size={22} strokeWidth={1.75} aria-hidden="true" />
              <span className="text-sm font-bold">
                دعم شفاف وأمان موثّق بالكامل
              </span>
            </div>
            <h2 className="text-xl font-bold text-foreground">
              لسه عندك استفسار قبل الشحن أو الاستيراد؟
            </h2>
            <p className="text-sm leading-[1.7] text-muted-foreground">
              راجع الأسئلة الشائعة حول فودافون كاش وإنستاباي، حدود الأجهزة،
              وطريقة عمل الطابور التلقائي للباقات قبل فتح بوابة العميل.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button asChild variant="interactive">
              <Link href="/guides/faq">
                <HelpCircle size={18} strokeWidth={1.75} aria-hidden="true" />
                <span>الأسئلة الشائعة</span>
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/packages">عرض الباقات</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
