"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TideProgressProps {
  value: number;
  max: number;
  label: string;
  summary?: string;
  tone?: "default" | "warning";
  className?: string;
}

/**
 * UI Moments "Tide Progress" adapted to MUQTAREN (--mq-*):
 * GPU-composited `transform: scaleX()` progress gauge with RTL logical origin
 * and `prefers-reduced-motion` transition fallback.
 */
export function TideProgress({
  value,
  max,
  label,
  summary,
  tone = "default",
  className,
}: TideProgressProps) {
  const safeMax = max > 0 ? max : 1;
  const clamped = Math.min(safeMax, Math.max(0, value));
  const ratio = clamped / safeMax;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="font-medium text-foreground">{label}</span>
        {summary ? (
          <span dir="ltr" className="font-mono text-xs font-semibold tabular-nums text-pine dark:text-emerald">
            {summary}
          </span>
        ) : null}
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={safeMax}
        aria-valuenow={Math.round(clamped)}
        className="h-3 w-full overflow-hidden rounded-full border border-border bg-muted"
      >
        <div
          style={{ transform: `scaleX(${ratio})` }}
          className={cn(
            "h-full w-full origin-left rounded-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none rtl:origin-right",
            tone === "warning" ? "bg-gold" : "bg-pine dark:bg-emerald",
          )}
        />
      </div>
    </div>
  );
}
