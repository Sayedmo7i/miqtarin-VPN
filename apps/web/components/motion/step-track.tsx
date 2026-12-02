"use client";

import * as React from "react";
import { ArrowRight, Check, Clock, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export interface StepTrackItem {
  id: string;
  title: string;
  subtitle?: string;
  meta?: string;
  state: "active" | "queued" | "completed";
  badge?: string;
}

export interface StepTrackProps {
  items: StepTrackItem[];
  ariaLabel?: string;
  className?: string;
}

/**
 * UI Moments "Step Track" adapted to MUQTAREN (--mq-*):
 * Ordered entitlement queue timeline with GPU `scaleX` progress bar,
 * `origin-left rtl:origin-right`, and `rtl:rotate-180` directional icons.
 */
export function StepTrack({
  items,
  ariaLabel = "مسار الباقات",
  className,
}: StepTrackProps) {
  if (items.length === 0) return null;

  const activeIndex = items.findIndex((item) => item.state === "active");
  const progressRatio =
    items.length <= 1
      ? activeIndex >= 0
        ? 1
        : 0
      : Math.max(0.15, (activeIndex >= 0 ? activeIndex + 1 : 1) / items.length);

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div
        aria-hidden="true"
        className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
      >
        <div
          style={{ transform: `scaleX(${progressRatio})` }}
          className="h-full w-full origin-left rounded-full bg-pine transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none dark:bg-emerald rtl:origin-right"
        />
      </div>

      <ol aria-label={ariaLabel} className="flex flex-col gap-2.5">
        {items.map((item, idx) => {
          const isActive = item.state === "active";
          const isCompleted = item.state === "completed";

          return (
            <li
              key={item.id}
              className={cn(
                "flex items-start justify-between gap-3 rounded-md border p-3.5 transition-colors duration-150 ease-[cubic-bezier(0.16,1,0.3,1)]",
                isActive
                  ? "border-pine/30 bg-secondary dark:border-emerald/35 dark:bg-elevated"
                  : "border-border bg-card",
              )}
            >
              <div className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-full border text-xs font-bold",
                    isActive
                      ? "border-emerald bg-emerald text-obsidian"
                      : isCompleted
                        ? "border-pine/30 bg-pine/10 text-pine dark:border-emerald/30 dark:bg-emerald/15 dark:text-emerald"
                        : "border-border bg-muted text-muted-foreground",
                  )}
                >
                  {isActive ? (
                    <ShieldCheck size={16} strokeWidth={1.75} />
                  ) : isCompleted ? (
                    <Check size={16} strokeWidth={1.75} />
                  ) : (
                    <Clock size={16} strokeWidth={1.75} />
                  )}
                </span>

                <div className="flex flex-col gap-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-foreground">
                      {item.title}
                    </span>
                    {item.badge ? (
                      <span
                        className={cn(
                          "inline-flex min-h-6 items-center rounded-full px-2.5 text-xs font-semibold",
                          isActive
                            ? "bg-emerald text-obsidian"
                            : "border border-border bg-muted text-muted-foreground",
                        )}
                      >
                        {item.badge}
                      </span>
                    ) : null}
                  </div>
                  {item.subtitle ? (
                    <p className="text-xs text-muted-foreground">
                      {item.subtitle}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
                {item.meta ? (
                  <span dir="ltr" className="font-mono tabular-nums">
                    {item.meta}
                  </span>
                ) : null}
                {idx < items.length - 1 ? (
                  <ArrowRight
                    size={16}
                    strokeWidth={1.75}
                    aria-hidden="true"
                    className="text-pine dark:text-emerald rtl:rotate-180"
                  />
                ) : null}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
